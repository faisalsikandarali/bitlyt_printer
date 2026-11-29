import { getDatabase } from "../connection.js";
export class JobsRepository {
    // Generate next sequential daily token, e.g. #A-01 -> #A-99
    static getNextDailyToken() {
        const db = getDatabase();
        const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
        const countRow = db.prepare(`
      SELECT COUNT(*) as count FROM print_jobs
      WHERE date(created_at) = date(?)
    `).get(today);
        const nextIndex = (countRow.count % 99) + 1;
        const padded = String(nextIndex).padStart(2, "0");
        return `#A-${padded}`;
    }
    static createJob(data) {
        const db = getDatabase();
        const job_token = this.getNextDailyToken();
        const insert = db.prepare(`
      INSERT INTO print_jobs (
        job_token, customer_phone, total_files, total_pages, total_amount, payment_status, payment_method, job_status
      ) VALUES (
        @job_token, @customer_phone, @total_files, @total_pages, @total_amount, 'unpaid', @payment_method, 'new'
      )
    `);
        const result = insert.run({
            job_token,
            customer_phone: data.customer_phone || null,
            total_files: data.total_files,
            total_pages: data.total_pages,
            total_amount: data.total_amount,
            payment_method: data.payment_method || "cash",
        });
        return db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(result.lastInsertRowid);
    }
    static getJobByToken(token) {
        const db = getDatabase();
        return db.prepare("SELECT * FROM print_jobs WHERE job_token = ?").get(token);
    }
    static getJobsByStatus(status) {
        const db = getDatabase();
        if (status) {
            return db.prepare("SELECT * FROM print_jobs WHERE job_status = ? ORDER BY id DESC").all(status);
        }
        return db.prepare("SELECT * FROM print_jobs ORDER BY id DESC LIMIT 50").all();
    }
    static updateJobStatus(id, status, operator_notes) {
        const db = getDatabase();
        const isCompleted = status === "completed" || status === "printed";
        const completed_at = isCompleted ? new Date().toISOString() : null;
        const stmt = db.prepare(`
      UPDATE print_jobs SET
        job_status = ?,
        operator_notes = COALESCE(?, operator_notes),
        completed_at = COALESCE(?, completed_at)
      WHERE id = ?
    `);
        const res = stmt.run(status, operator_notes || null, completed_at, id);
        return res.changes > 0;
    }
    static addJobFile(file) {
        const db = getDatabase();
        const insert = db.prepare(`
      INSERT INTO job_files (
        job_id, original_filename, stored_path, processed_path, file_type, page_count, file_size_bytes
      ) VALUES (
        @job_id, @original_filename, @stored_path, @processed_path, @file_type, @page_count, @file_size_bytes
      )
    `);
        const res = insert.run({
            job_id: file.job_id,
            original_filename: file.original_filename,
            stored_path: file.stored_path,
            processed_path: file.processed_path || null,
            file_type: file.file_type,
            page_count: file.page_count,
            file_size_bytes: file.file_size_bytes,
        });
        return db.prepare("SELECT * FROM job_files WHERE id = ?").get(res.lastInsertRowid);
    }
    static getJobById(id) {
        const db = getDatabase();
        return db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(id);
    }
    static getJobFiles(job_id) {
        const db = getDatabase();
        return db.prepare("SELECT * FROM job_files WHERE job_id = ?").all(job_id);
    }
    static updateJobFile(fileId, data) {
        const db = getDatabase();
        const stmt = db.prepare(`
      UPDATE job_files SET
        processed_path = @processed_path,
        page_count = @page_count,
        file_size_bytes = @file_size_bytes
      WHERE id = @fileId
    `);
        const res = stmt.run({ ...data, fileId });
        return res.changes > 0;
    }
}
//# sourceMappingURL=jobsRepo.js.map