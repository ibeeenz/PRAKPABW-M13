import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Book } from '../books/book.entity';
import { User } from '../users/user.entity';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'int' })
  user_id;

  @Column({ type: 'int' })
  book_id;

  @Column({ type: 'varchar', length: 20, default: 'Dipinjam' })
  status;

  @Column({ type: 'datetime' })
  borrowed_at;

  @Column({ type: 'datetime', nullable: true })
  returned_at;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @ManyToOne(() => User, (user) => user.loans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user;

  @ManyToOne(() => Book, (book) => book.loans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'book_id' })
  book;
}