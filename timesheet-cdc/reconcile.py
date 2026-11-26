# ==============================================================================
# AUTOMATED RECONCILIATION: POSTGRESQL VS MONGODB PARITY CHECK
# Skenario AT-09: Verifikasi Konsistensi Matematis Tanpa Selisih Data
# ==============================================================================

import sys
import psycopg2
from pymongo import MongoClient
from config import PostgresConfig, MongoConfig


def format_duration(minutes: int) -> str:
    """Format menit ke format jam dan menit yang ramah dibaca."""
    if minutes is None:
        minutes = 0
    h = minutes // 60
    m = minutes % 60
    return f"{h} Jam {m} Menit ({minutes} Menit)"


def run_reconciliation():
    print("=" * 72)
    print(" SKRIP REKONSILIASI KONSISTENSI DATA (SKENARIO AT-09)")
    print(" Membandingkan PostgreSQL (OLTP) vs MongoDB 7.0 (Read Projection)")
    print("=" * 72)

    # 1. Buka Koneksi ke Kedua Database
    try:
        pg_conn = psycopg2.connect(
            dbname=PostgresConfig.DB,
            user=PostgresConfig.USER,
            password=PostgresConfig.PASSWORD,
            host=PostgresConfig.HOST,
            port=PostgresConfig.PORT,
        )
        pg_cur = pg_conn.cursor()
    except Exception as e:
        print(f"[ERROR] Gagal terhubung ke PostgreSQL: {e}", file=sys.stderr)
        return False

    try:
        mongo_client = MongoClient(MongoConfig.get_uri(), serverSelectionTimeoutMS=4000)
        mongo_db = mongo_client[MongoConfig.DB]
        projection_col = mongo_db[MongoConfig.PROJECTION_COLLECTION]
        checkpoint_col = mongo_db[MongoConfig.CHECKPOINT_COLLECTION]
    except Exception as e:
        print(f"[ERROR] Gagal terhubung ke MongoDB: {e}", file=sys.stderr)
        return False

    all_matched = True

    # 2. Pengecekan Checkpoint Terakhir
    checkpoint = checkpoint_col.find_one({"_id": "timesheet_cdc_worker"})
    last_lsn = checkpoint.get("last_lsn", "None") if checkpoint else "Belum Ada (Initial State)"
    last_updated = checkpoint.get("updated_at", "-") if checkpoint else "-"

    print(f"\n[INFO LSN CHECKPOINT]")
    print(f"  * Posisi LSN Terakhir CDC : {last_lsn}")
    print(f"  * Waktu Pembaruan Terakhir : {last_updated}\n")

    # 3. Metrik 1: Total Jumlah Rekaman Data (Row Count)
    pg_cur.execute("SELECT COUNT(*) FROM timesheets;")
    pg_count = pg_cur.fetchone()[0]

    mongo_count = projection_col.count_documents({})

    count_match = (pg_count == mongo_count)
    if not count_match:
        all_matched = False

    status_count = "[MATCH] Data konsisten" if count_match else "[MISMATCH] Selisih data"
    print(f"[METRIK 1: TOTAL JUMLAH DATA]")
    print(f"  * PostgreSQL 'timesheets'      : {pg_count} Baris")
    print(f"  * MongoDB 'timesheet_projection': {mongo_count} Dokumen")
    print(f"  * Status Evaluasi              : {status_count}\n")

    # 4. Metrik 2: Total Durasi Keseluruhan (Global Duration Sum)
    pg_cur.execute("SELECT COALESCE(SUM(duration_minutes), 0) FROM timesheets;")
    pg_total_minutes = int(pg_cur.fetchone()[0])

    mongo_total_pipeline = [
        {"$group": {"_id": None, "total": {"$sum": "$duration_minutes"}}}
    ]
    mongo_agg = list(projection_col.aggregate(mongo_total_pipeline))
    mongo_total_minutes = mongo_agg[0]["total"] if mongo_agg else 0

    duration_match = (pg_total_minutes == mongo_total_minutes)
    if not duration_match:
        all_matched = False

    status_dur = "[MATCH] Durasi 100% identik" if duration_match else "[MISMATCH] Selisih durasi"
    print(f"[METRIK 2: TOTAL DURASI KERJA KESELURUHAN]")
    print(f"  * PostgreSQL Total : {format_duration(pg_total_minutes)}")
    print(f"  * MongoDB Total    : {format_duration(mongo_total_minutes)}")
    print(f"  * Status Evaluasi  : {status_dur}\n")

    # 5. Metrik 3: Rekapitulasi Per Karyawan (User Grouping)
    print(f"[METRIK 3: REKAPITULASI TOTAL DURASI PER KARYAWAN]")
    pg_user_query = """
        SELECT u.id, u.name, u.email, COALESCE(SUM(t.duration_minutes), 0), COUNT(t.id)
        FROM users u
        LEFT JOIN timesheets t ON u.id = t.user_id
        GROUP BY u.id, u.name, u.email
        ORDER BY u.id ASC;
    """
    pg_cur.execute(pg_user_query)
    pg_user_rows = pg_cur.fetchall()

    for uid, uname, uemail, u_minutes, u_entries in pg_user_rows:
        # Kueri ke Mongo
        mongo_user_pipe = [
            {"$match": {"user.id": uid}},
            {"$group": {"_id": "$user.id", "total": {"$sum": "$duration_minutes"}, "count": {"$sum": 1}}},
        ]
        m_user_res = list(projection_col.aggregate(mongo_user_pipe))
        m_u_minutes = m_user_res[0]["total"] if m_user_res else 0
        m_u_entries = m_user_res[0]["count"] if m_user_res else 0

        u_match = (u_minutes == m_u_minutes and u_entries == m_u_entries)
        if not u_match:
            all_matched = False

        status_tag = "  [OK]" if u_match else "  [MISMATCH]"
        print(f"{status_tag} User [{uid}] {uname} ({uemail}):")
        print(f"      - Postgres: {u_entries} entri | {format_duration(u_minutes)}")
        print(f"      - Mongo   : {m_u_entries} entri | {format_duration(m_u_minutes)}")

    # 6. Kesimpulan Akhir
    print("\n" + "=" * 72)
    if all_matched:
        print(" HASIL AKHIR: SELURUH DATA SINKRON 100% IDENTIK!")
        print(" STATUS PENGUJIAN AT-09: [PASSED] PARITY & CONSISTENCY VERIFIED")
    else:
        print(" HASIL AKHIR: TERDAPAT KETIDAKSINKRONAN DATA ANTARA POSTGRES DAN MONGO!")
        print(" STATUS PENGUJIAN AT-09: [FAILED] MISMATCH DETECTED")
    print("=" * 72 + "\n")

    pg_cur.close()
    pg_conn.close()
    mongo_client.close()
    return all_matched


if __name__ == "__main__":
    run_reconciliation()
