import { type Request, type Response } from "express";
import { db } from "../db/db";
import { books } from "../db/schema";
import type { BookFormSchema } from "../validation/books.validationSchema";

async function getAllBooks(req: Request, res: Response) {
  const allBooks = await db.select().from(books);
  res.json({ data: allBooks ?? [] });
}

async function getBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from getBook id: " + id);
}

async function createBook(req: Request, res: Response) {
  const data = req.body as BookFormSchema;
  const result = await db
    .insert(books)
    .values({ ...data, lang_code: "es", license_statement: "unknown" })
    .returning();
  res.status(201).json(result);
}

async function deleteBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from deleteBooks id: " + id);
}

async function updateBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from updateBooks id: " + id);
}

export default { getAllBooks, getBook, createBook, deleteBook, updateBook };
