import { type Request, type Response } from "express";

async function getAllBooks(req: Request, res: Response) {
  res.send("hello from getAllBooks");
}

async function getBook(req: Request, res: Response) {
  const id = req.params.id;
  res.send("hello from getBooks id: " + id);
}

async function createBook(req: Request, res: Response) {
  res.send("hello from createBook");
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
