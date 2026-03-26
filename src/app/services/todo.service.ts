import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TodoItem } from '../models/todo-item';

const STORAGE_KEY = 'todo_items';

const SEED_DATA: TodoItem[] = [
  { id: 1, title: 'Buy groceries', description: 'Milk, bread, eggs, and coffee', completed: false },
  { id: 2, title: 'Clean the house', description: 'Vacuum, mop, and dust all rooms', completed: true },
  { id: 3, title: 'Read a book', description: 'Finish reading "Clean Code" by Robert C. Martin', completed: false },
  { id: 4, title: 'Go for a run', description: 'Complete a 5km run around the park', completed: false },
  { id: 5, title: 'Write unit tests', description: 'Add tests for the new feature module', completed: true },
];

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private readonly itemsSubject = new BehaviorSubject<TodoItem[]>([]);

  getItems(): Observable<TodoItem[]> {
    return this.itemsSubject.asObservable();
  }

  loadItems(): Observable<TodoItem[]> {
    const items = this.readFromStorage();
    return of(items).pipe(
      tap(data => this.itemsSubject.next(data))
    );
  }

  addItem(title: string, description: string): Observable<TodoItem> {
    const items = this.itemsSubject.getValue();
    const nextId = items.length > 0
      ? Math.max(...items.map(i => i.id)) + 1
      : 1;
    const newItem: TodoItem = { id: nextId, title, description, completed: false };
    const updated = [...items, newItem];
    this.saveToStorage(updated);
    this.itemsSubject.next(updated);
    return of(newItem);
  }

  toggleCompleted(id: number): Observable<TodoItem | undefined> {
    const items = this.itemsSubject.getValue();
    const updated = items.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    this.saveToStorage(updated);
    this.itemsSubject.next(updated);
    return of(updated.find(i => i.id === id));
  }

  reorderItems(items: TodoItem[]): Observable<TodoItem[]> {
    this.saveToStorage(items);
    this.itemsSubject.next(items);
    return of(items);
  }

  private readFromStorage(): TodoItem[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [...SEED_DATA];
      }
    }
    return [...SEED_DATA];
  }

  private saveToStorage(items: TodoItem[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }
}
