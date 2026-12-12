import {
  ConflictException, Dependencies, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book), ConfigService)
export class LoansService {
  constructor(loansRepository, booksRepository, config) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(loan) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: loan.id,
      user_id: loan.user_id,
      book_id: loan.book_id,
      status: loan.status,
      borrowed_at: loan.borrowed_at,
      returned_at: loan.returned_at,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? {
            id: loan.book.id,
            title: loan.book.title,
            author: loan.book.author,
            cover_url: loan.book.cover_path
              ? `${appUrl}/api/books/${loan.book.id}/cover`
              : null,
          }
        : null,
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true },
    });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah peminjaman ini');
    }
    return loan;
  }

  // Hanya peminjaman milik pengguna yang sedang login
  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { created_at: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({ where: { id: data.book_id } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');

    const active = await this.loansRepository.findOne({
      where: { user_id: Number(userId), book_id: book.id, status: 'Dipinjam' },
    });
    if (active) throw new ConflictException('Anda masih meminjam buku ini');

    if (book.stock < 1) throw new ConflictException('Stok buku habis');

    book.stock -= 1;
    await this.booksRepository.save(book);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        user_id: Number(userId),
        book_id: book.id,
        status: 'Dipinjam',
        borrowed_at: new Date(),
        returned_at: null,
      }),
    );
    return this.toResponse(await this.findEntity(loan.id));
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    if (loan.status === 'Dikembalikan') {
      throw new ConflictException('Buku sudah dikembalikan');
    }

    loan.status = data.status;
    loan.returned_at = new Date();
    await this.loansRepository.save(loan);

    // stok bertambah kembali
    await this.booksRepository.increment({ id: loan.book_id }, 'stock', 1);
    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    // jika masih dipinjam, stok dikembalikan
    if (loan.status === 'Dipinjam') {
      await this.booksRepository.increment({ id: loan.book_id }, 'stock', 1);
    }
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}