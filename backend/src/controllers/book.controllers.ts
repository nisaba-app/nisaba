import { type Request, type Response } from "express";
import { db } from "../db/db";
import { books } from "../db/schema";
import type {
  BookWithAgentFormSchema,
  BookQueryParamsSchema,
} from "../validation/books.validationSchema";
import { createBookWithAgents } from "../services/books.services";

async function getAllBooks(req: Request, res: Response) {
  console.log("req.query", req.query);
  const query: BookQueryParamsSchema = req.query;
  const allBooks = await db.select().from(books);
  res.json({ data: allBooks ?? [] });
}

async function getBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from getBook id: " + id);
}

async function createBook(req: Request, res: Response) {
  const body: BookWithAgentFormSchema = req.body;
  const { book, agents } = await createBookWithAgents(body);
  res.status(201).json({ data: { agents, ...book } });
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
