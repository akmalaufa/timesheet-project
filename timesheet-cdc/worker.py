# ==============================================================================
# CDC WORKER ENGINE: POSTGRESQL WAL -> MONGODB PROJECTION
# Standard: Event-Driven Logical Decoding (test_decoding) + LSN Checkpointing
# ==============================================================================

import re
import sys
import time
import signal
from datetime import datetime, timezone
import psycopg2
from pymongo import MongoClient
from config import PostgresConfig, MongoConfig


class TimesheetCDCWorker:
    def __init__(self):
        self.pg_conn = None
        self.pg_cur = None
        self.mongo_client = None
        self.mongo_db = None
        self.projection_col = None
        self.checkpoint_col = None
        self.is_running = True
        self.total_synced_events = 0

        # Pattern regex untuk membaca format decoding PostgreSQL test_decoding
        # Contoh: table public.timesheets: INSERT: id[bigint]:1 user_id[bigint]:2 ...
        self.change_pattern = re.compile(
            r"table public\.timesheets:\s+(INSERT|UPDATE|DELETE):\s+(.*)"
        )
        self.id_pattern = re.compile(r"id\[(?:bigint|integer)\]:(\d+)")

    def connect(self):
        """Membuka koneksi ke PostgreSQL dan MongoDB."""
        print("[1/3] Menghubungkan ke PostgreSQL (OLTP Source)...")
        self.pg_conn = psycopg2.connect(
            dbname=PostgresConfig.DB,
            user=PostgresConfig.USER,
            password=PostgresConfig.PASSWORD,
            host=PostgresConfig.HOST,
            port=PostgresConfig.PORT,
        )
        self.pg_conn.autocommit = True
        self.pg_cur = self.pg_conn.cursor()
        print(f"      -> Terhubung ke PostgreSQL: {PostgresConfig.HOST}:{PostgresConfig.PORT}/{PostgresConfig.DB}")

        print("[2/3] Menghubungkan ke MongoDB (Read-Model Projection Target)...")
        self.mongo_client = MongoClient(MongoConfig.get_uri(), serverSelectionTimeoutMS=5000)
        # Test ping koneksi
        self.mongo_client.admin.command("ping")
        self.mongo_db = self.mongo_client[MongoConfig.DB]
        self.projection_col = self.mongo_db[MongoConfig.PROJECTION_COLLECTION]
        self.checkpoint_col = self.mongo_db[MongoConfig.CHECKPOINT_COLLECTION]
        print(f"      -> Terhubung ke MongoDB: {MongoConfig.HOST}:{MongoConfig.PORT}/{MongoConfig.DB}")
        print(f"      -> Target Collection: '{MongoConfig.PROJECTION_COLLECTION}'")

    def ensure_replication_slot(self):
        """Memastikan replication slot di PostgreSQL sudah aktif."""
        print(f"[3/3] Memeriksa Replication Slot '{PostgresConfig.SLOT_NAME}'...")
        self.pg_cur.execute(
            "SELECT slot_name, plugin, active FROM pg_replication_slots WHERE slot_name = %s;",
            (PostgresConfig.SLOT_NAME,),
        )
        slot = self.pg_cur.fetchone()

        if not slot:
            print(f"      -> Slot '{PostgresConfig.SLOT_NAME}' belum ada. Membuat logical slot baru...")
            self.pg_cur.execute(
                "SELECT pg_create_logical_replication_slot(%s, %s);",
                (PostgresConfig.SLOT_NAME, PostgresConfig.PLUGIN),
            )
            print(f"      -> Slot '{PostgresConfig.SLOT_NAME}' berhasil dibuat dengan plugin '{PostgresConfig.PLUGIN}'.")
        else:
            print(f"      -> Slot '{PostgresConfig.SLOT_NAME}' sudah aktif (Plugin: {slot[1]}).")

    def perform_initial_snapshot(self):
        """
        Sinkronisasi Awal (Backfill Snapshot):
        Jika collection MongoDB masih kosong, salin seluruh data timesheet eksisting dari PostgreSQL.
        """
        existing_mongo_count = self.projection_col.count_documents({})
        if existing_mongo_count == 0:
            print("\n[SNAPSHOT] Collection MongoDB masih kosong. Memulai Initial Snapshot dari PostgreSQL...")
            query = """
                SELECT t.id, t.work_date, t.activity, t.duration_minutes, t.notes,
                       t.created_at, t.updated_at,
                       u.id AS user_id, u.name AS user_name, u.email AS user_email,
                       p.id AS project_id, p.code AS project_code, p.name AS project_name
                FROM timesheets t
                JOIN users u ON t.user_id = u.id
                JOIN projects p ON t.project_id = p.id
                ORDER BY t.id ASC;
            """
            self.pg_cur.execute(query)
            rows = self.pg_cur.fetchall()

            if not rows:
                print("           -> Tabel timesheets di PostgreSQL kosong. Tidak ada data awal.")
                return

            print(f"           -> Menyalin {len(rows)} data historis dari PostgreSQL ke MongoDB...")
            for r in rows:
                doc = {
                    "_id": r[0],
                    "timesheet_id": r[0],
                    "work_date": str(r[1]),
                    "activity": r[2],
                    "duration_minutes": r[3],
                    "notes": r[4],
                    "created_at": r[5].isoformat() if r[5] else None,
                    "updated_at": r[6].isoformat() if r[6] else None,
                    "user": {
                        "id": r[7],
                        "name": r[8],
                        "email": r[9],
                    },
                    "project": {
                        "id": r[10],
                        "code": r[11],
                        "name": r[12],
                    },
                    "synced_at": datetime.now(timezone.utc).isoformat(),
                    "source": "initial_snapshot",
                }
                self.projection_col.replace_one({"_id": doc["_id"]}, doc, upsert=True)

            print(f"[SNAPSHOT] Selesai! {len(rows)} dokumen berhasil diproyeksikan ke MongoDB.\n")
        else:
            print(f"\n[INFO] Collection MongoDB sudah memiliki {existing_mongo_count} dokumen. Melanjutkan streaming CDC...\n")

    def fetch_enriched_timesheet(self, timesheet_id: int):
        """Mengambil data lengkap terdenormalisasi (timesheet + user + project) dari PostgreSQL."""
        query = """
            SELECT t.id, t.work_date, t.activity, t.duration_minutes, t.notes,
                   t.created_at, t.updated_at,
                   u.id AS user_id, u.name AS user_name, u.email AS user_email,
                   p.id AS project_id, p.code AS project_code, p.name AS project_name
            FROM timesheets t
            JOIN users u ON t.user_id = u.id
            JOIN projects p ON t.project_id = p.id
            WHERE t.id = %s;
        """
        self.pg_cur.execute(query, (timesheet_id,))
        row = self.pg_cur.fetchone()
        if not row:
            return None

        return {
            "_id": row[0],
            "timesheet_id": row[0],
            "work_date": str(row[1]),
            "activity": row[2],
            "duration_minutes": row[3],
            "notes": row[4],
            "created_at": row[5].isoformat() if row[5] else None,
            "updated_at": row[6].isoformat() if row[6] else None,
            "user": {
                "id": row[7],
                "name": row[8],
                "email": row[9],
            },
            "project": {
                "id": row[10],
                "code": row[11],
                "name": row[12],
            },
            "synced_at": datetime.now(timezone.utc).isoformat(),
        }

    def process_change(self, lsn: str, xid: str, data_str: str):
        """Memproses satu baris data perubahan dari PostgreSQL WAL."""
        match = self.change_pattern.search(data_str)
        if not match:
            return

        action = match.group(1).upper()
        details = match.group(2)

        id_match = self.id_pattern.search(details)
        if not id_match:
            return

        timesheet_id = int(id_match.group(1))

        if action in ("INSERT", "UPDATE"):
            doc = self.fetch_enriched_timesheet(timesheet_id)
            if doc:
                doc["last_lsn"] = lsn
                self.projection_col.replace_one({"_id": doc["_id"]}, doc, upsert=True)
                self.total_synced_events += 1
                
                print(
                    f"[CDC {action}] LSN: {lsn} | ID: {timesheet_id} | "
                    f"User: '{doc['user']['name']}' | Proyek: [{doc['project']['code']}] | "
                    f"Durasi: {doc['duration_minutes']}m | Aktivitas: \"{doc['activity']}\""
                )
        elif action == "DELETE":
            res = self.projection_col.delete_one({"_id": timesheet_id})
            self.total_synced_events += 1
            print(
                f"[CDC DELETE] LSN: {lsn} | ID: {timesheet_id} | "
                f"Dihapus dari MongoDB projection (Deleted: {res.deleted_count})"
            )

        # Simpan checkpoint LSN terakhir ke MongoDB
        self.checkpoint_col.replace_one(
            {"_id": "timesheet_cdc_worker"},
            {
                "_id": "timesheet_cdc_worker",
                "last_lsn": lsn,
                "last_action": action,
                "last_timesheet_id": timesheet_id,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            },
            upsert=True,
        )

    def start_streaming(self):
        """Looping utama mendengarkan perubahan transaksi dari PostgreSQL WAL secara real-time."""
        print("=================================================================")
        print(" CDC WORKER BERJALAN DENGAN SUKSES! (LISTENING FOR REAL-TIME WAL)")
        print(" Tekan Ctrl + C di terminal untuk menghentikan worker secara aman.")
        print("=================================================================\n")

        while self.is_running:
            try:
                # Ambil hingga 100 perubahan transaksi dari slot replikasi
                self.pg_cur.execute(
                    "SELECT lsn, xid, data FROM pg_logical_slot_get_changes(%s, NULL, 100);",
                    (PostgresConfig.SLOT_NAME,),
                )
                changes = self.pg_cur.fetchall()

                if changes:
                    for lsn, xid, data_str in changes:
                        self.process_change(lsn, str(xid), data_str)

                time.sleep(0.5)
            except (psycopg2.OperationalError, psycopg2.DatabaseError) as db_err:
                if not self.is_running:
                    break
                print(f"[RECONNECT] Koneksi terputus: {db_err}. Mencoba menyambung ulang dalam 3 detik...")
                time.sleep(3)
                try:
                    self.connect()
                except Exception:
                    pass
            except Exception as e:
                print(f"[ERROR] Terjadi kesalahan: {e}")
                time.sleep(1)

    def stop(self):
        """Menutup koneksi dengan aman saat user menekan Ctrl + C."""
        print("\n\n[SHUTDOWN] Menghentikan CDC Worker secara aman (Graceful Shutdown)...")
        self.is_running = False
        try:
            if self.pg_cur:
                self.pg_cur.close()
            if self.pg_conn:
                self.pg_conn.close()
            if self.mongo_client:
                self.mongo_client.close()
        except Exception:
            pass
        print(f"[SHUTDOWN] Selesai. Total event CDC yang disinkronkan sesi ini: {self.total_synced_events}")
        print("Sampai jumpa!\n")


def main():
    worker = TimesheetCDCWorker()

    def sig_handler(sig, frame):
        worker.stop()
        sys.exit(0)

    signal.signal(signal.SIGINT, sig_handler)
    signal.signal(signal.SIGTERM, sig_handler)

    try:
        worker.connect()
        worker.ensure_replication_slot()
        worker.perform_initial_snapshot()

        # Jalankan audit rekonsiliasi awal (Pre-Flight Parity Audit)
        print("\n[STARTUP AUDIT] Menjalankan rekonsiliasi awal integritas data (AT-09)...")
        try:
            from reconcile import run_reconciliation
            run_reconciliation()
        except Exception as audit_err:
            print(f"[STARTUP AUDIT ERROR] Gagal menjalankan audit rekonsiliasi awal: {audit_err}")

        worker.start_streaming()
    except KeyboardInterrupt:
        worker.stop()


if __name__ == "__main__":
    main()
