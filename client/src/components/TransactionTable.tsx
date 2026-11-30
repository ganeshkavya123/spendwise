import { Pencil, Trash2 } from 'lucide-react';
import type { Transaction } from '../types';
import { formatDate, formatRecorded, formatSignedAmount } from '../utils/format';
import { CategoryBadge } from './CategoryBadge';

interface TransactionTableProps {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
}

export function TransactionTable({ transactions, onEdit, onDelete }: TransactionTableProps) {
  const showActions = Boolean(onEdit || onDelete);

  return (
    <>
      <div className="table-scroll">
        <table className="table">
          <caption className="sr-only">Transactions</caption>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Date</th>
              {showActions ? <th className="actions-col">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>
                  <div className="txn-title">
                    <strong>{transaction.title}</strong>
                    {transaction.description ? <span>{transaction.description}</span> : null}
                  </div>
                </td>
                <td>
                  <CategoryBadge
                    name={transaction.categoryName}
                    color={transaction.categoryColor}
                    icon={transaction.categoryIcon}
                  />
                </td>
                <td className={`amount ${transaction.type}`}>{formatSignedAmount(transaction.type, transaction.amount)}</td>
                <td>
                  <span className={`pill ${transaction.type}`}>{transaction.type === 'income' ? 'Income' : 'Expense'}</span>
                </td>
                <td>
                  <div className="txn-title">
                    <time dateTime={transaction.transactionDate}>{formatDate(transaction.transactionDate)}</time>
                    <span>Added {formatRecorded(transaction.createdAt)}</span>
                  </div>
                </td>
                {showActions ? (
                  <td>
                    <div className="row-actions">
                      {onEdit ? (
                        <button type="button" className="icon-btn" aria-label={`Edit ${transaction.title}`} onClick={() => onEdit(transaction)}>
                          <Pencil size={16} />
                        </button>
                      ) : null}
                      {onDelete ? (
                        <button type="button" className="icon-btn danger" aria-label={`Delete ${transaction.title}`} onClick={() => onDelete(transaction)}>
                          <Trash2 size={16} />
                        </button>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="txn-cards">
        {transactions.map((transaction) => (
          <article key={transaction.id} className="txn-card">
            <div>
              <strong>{transaction.title}</strong>
              {transaction.description ? <p>{transaction.description}</p> : null}
              <CategoryBadge name={transaction.categoryName} color={transaction.categoryColor} icon={transaction.categoryIcon} />
            </div>
            <div className="txn-card-side">
              <span className={`amount ${transaction.type}`}>{formatSignedAmount(transaction.type, transaction.amount)}</span>
              <span className={`pill ${transaction.type}`}>{transaction.type === 'income' ? 'Income' : 'Expense'}</span>
              <time dateTime={transaction.transactionDate}>{formatDate(transaction.transactionDate)}</time>
              <span>Added {formatRecorded(transaction.createdAt)}</span>
              {showActions ? (
                <div className="row-actions">
                  {onEdit ? (
                    <button type="button" className="icon-btn" aria-label={`Edit ${transaction.title}`} onClick={() => onEdit(transaction)}>
                      <Pencil size={16} />
                    </button>
                  ) : null}
                  {onDelete ? (
                    <button type="button" className="icon-btn danger" aria-label={`Delete ${transaction.title}`} onClick={() => onDelete(transaction)}>
                      <Trash2 size={16} />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
