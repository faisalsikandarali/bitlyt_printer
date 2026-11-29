import { getDatabase } from "../connection.js";

export interface PrintJob {
  id: number;
  job_token: string;
  customer_phone?: string;
  total_files: number;
  total_pages: number;
  total_amount: number;
  payment_status: "unpaid" | "paid" | "refunded";
  payment_method: "cash" | "easypaisa" | "jazzcash";
  job_status: "new" | "pending_approval" | "approved" | "printing" | "printed" | "completed" | "rejected";
  operator_notes?: string;
  created_at: string;
  completed_at?: string;
}

export interface JobFile {
  id: number;
  job_id: number;
  original_filename: string;
  stored_path: string;
  processed_path?: string;
  file_type: string;
  page_count: number;
  file_size_bytes: number;
  created_at: string;
}

export class JobsRepository {
  // Generate next sequential daily token, e.g. #A-01 -> #A-99
  static getNextDailyToken(): string {
    const db = getDatabase();
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const countRow = db.prepare(`
      SELECT COUNT(*) as count FROM print_jobs
      WHERE date(created_at) = date(?)
    `).get(today) as { count: number };

    const nextIndex = (countRow.count % 99) + 1;
    const padded = String(nextIndex).padStart(2, "0");
    return `#A-${padded}`;
  }

  static createJob(data: {
    customer_phone?: string;
    total_files: number;
    total_pages: number;
    total_amount: number;
    payment_method?: "cash" | "easypaisa" | "jazzcash";
  }): PrintJob {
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

    return db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(result.lastInsertRowid) as PrintJob;
  }

  static getJobByToken(token: string): PrintJob | undefined {
    const db = getDatabase();
    return db.prepare("SELECT * FROM print_jobs WHERE job_token = ?").get(token) as PrintJob | undefined;
  }

  static getJobsByStatus(status?: string): PrintJob[] {
    const db = getDatabase();
    if (status) {
      return db.prepare("SELECT * FROM print_jobs WHERE job_status = ? ORDER BY id DESC").all(status) as PrintJob[];
    }
    return db.prepare("SELECT * FROM print_jobs ORDER BY id DESC LIMIT 50").all() as PrintJob[];
  }

  static updateJobStatus(id: number, status: PrintJob["job_status"], operator_notes?: string): boolean {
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

  static addJobFile(file: Omit<JobFile, "id" | "created_at">): JobFile {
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

    return db.prepare("SELECT * FROM job_files WHERE id = ?").get(res.lastInsertRowid) as JobFile;
  }

  static getJobById(id: number): PrintJob | undefined {
    const db = getDatabase();
    return db.prepare("SELECT * FROM print_jobs WHERE id = ?").get(id) as PrintJob | undefined;
  }

  static getJobFiles(job_id: number): JobFile[] {
    const db = getDatabase();
    return db.prepare("SELECT * FROM job_files WHERE job_id = ?").all(job_id) as JobFile[];
  }

  static updateJobFile(fileId: number, data: { processed_path: string; page_count: number; file_size_bytes: number }): boolean {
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
