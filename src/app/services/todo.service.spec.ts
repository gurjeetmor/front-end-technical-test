import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';
import { TodoItem } from '../models/todo-item';
import { take } from 'rxjs';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TodoService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('loadItems', () => {
    it('should return seed data when localStorage is empty', () => {
      let items: TodoItem[] = [];
      service.loadItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.length).toBe(5);
      expect(items[0].title).toBe('Buy groceries');
    });

    it('should return data from localStorage when present', () => {
      const stored: TodoItem[] = [
        { id: 99, title: 'Stored item', description: 'From storage', completed: true }
      ];
      localStorage.setItem('todo_items', JSON.stringify(stored));

      let items: TodoItem[] = [];
      service.loadItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.length).toBe(1);
      expect(items[0].id).toBe(99);
      expect(items[0].title).toBe('Stored item');
    });

    it('should fall back to seed data when localStorage contains invalid JSON', () => {
      localStorage.setItem('todo_items', 'not valid json');

      let items: TodoItem[] = [];
      service.loadItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.length).toBe(5);
    });

    it('should push loaded items to the items observable', () => {
      let streamedItems: TodoItem[] = [];
      service.getItems().pipe(take(2)).subscribe(items => streamedItems = items);

      expect(streamedItems.length).toBe(0);

      service.loadItems().pipe(take(1)).subscribe();

      expect(streamedItems.length).toBe(5);
    });
  });

  describe('getItems', () => {
    it('should return an observable', () => {
      const result = service.getItems();
      expect(result.subscribe).toBeDefined();
    });

    it('should initially emit an empty array', () => {
      let items: TodoItem[] | undefined;
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items).toEqual([]);
    });

    it('should emit updated items after loadItems is called', () => {
      let items: TodoItem[] = [];
      service.getItems().subscribe(result => items = result);

      service.loadItems().pipe(take(1)).subscribe();

      expect(items.length).toBe(5);
    });
  });

  describe('addItem', () => {
    beforeEach(() => {
      service.loadItems().pipe(take(1)).subscribe();
    });

    it('should add a new item to the list', () => {
      service.addItem('New task', 'A new description');

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.length).toBe(6);
      expect(items[5].title).toBe('New task');
      expect(items[5].description).toBe('A new description');
    });

    it('should set the new item as not completed', () => {
      service.addItem('New task', 'Description');

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items[5].completed).toBe(false);
    });

    it('should assign an id one higher than the current max', () => {
      service.addItem('New task', 'Description');

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items[5].id).toBe(6);
    });

    it('should return the newly created item as an observable', () => {
      let newItem: TodoItem | undefined;
      service.addItem('New task', 'Description').pipe(take(1)).subscribe(result => newItem = result);

      expect(newItem).toBeDefined();
      expect(newItem!.title).toBe('New task');
      expect(newItem!.id).toBe(6);
    });

    it('should persist the new item to localStorage', () => {
      service.addItem('New task', 'Description');

      const stored = JSON.parse(localStorage.getItem('todo_items')!);
      expect(stored.length).toBe(6);
      expect(stored[5].title).toBe('New task');
    });

    it('should assign id 1 when the list is empty', () => {
      service.reorderItems([]);
      service.addItem('First item', 'Description');

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items[0].id).toBe(1);
    });
  });

  describe('toggleCompleted', () => {
    beforeEach(() => {
      service.loadItems().pipe(take(1)).subscribe();
    });

    it('should toggle an incomplete item to completed', () => {
      service.toggleCompleted(1);

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.find(i => i.id === 1)!.completed).toBe(true);
    });

    it('should toggle a completed item to incomplete', () => {
      service.toggleCompleted(2);

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.find(i => i.id === 2)!.completed).toBe(false);
    });

    it('should not affect other items', () => {
      service.toggleCompleted(1);

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items.find(i => i.id === 2)!.completed).toBe(true);
      expect(items.find(i => i.id === 3)!.completed).toBe(false);
    });

    it('should return the toggled item as an observable', () => {
      let toggled: TodoItem | undefined;
      service.toggleCompleted(1).pipe(take(1)).subscribe(result => toggled = result);

      expect(toggled).toBeDefined();
      expect(toggled!.id).toBe(1);
      expect(toggled!.completed).toBe(true);
    });

    it('should return undefined for a non-existent id', () => {
      let result: TodoItem | undefined = { id: -1, title: '', description: '', completed: false };
      service.toggleCompleted(999).pipe(take(1)).subscribe(r => result = r);

      expect(result).toBeUndefined();
    });

    it('should persist the toggled state to localStorage', () => {
      service.toggleCompleted(1);

      const stored: TodoItem[] = JSON.parse(localStorage.getItem('todo_items')!);
      expect(stored.find(i => i.id === 1)!.completed).toBe(true);
    });
  });

  describe('reorderItems', () => {
    beforeEach(() => {
      service.loadItems().pipe(take(1)).subscribe();
    });

    it('should update the items to the new order', () => {
      let original: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => original = result);

      const reversed = [...original].reverse();
      service.reorderItems(reversed);

      let items: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => items = result);

      expect(items[0].id).toBe(5);
      expect(items[4].id).toBe(1);
    });

    it('should return the reordered items as an observable', () => {
      let original: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => original = result);

      const reversed = [...original].reverse();
      let result: TodoItem[] = [];
      service.reorderItems(reversed).pipe(take(1)).subscribe(r => result = r);

      expect(result[0].id).toBe(5);
    });

    it('should persist the new order to localStorage', () => {
      let original: TodoItem[] = [];
      service.getItems().pipe(take(1)).subscribe(result => original = result);

      const reversed = [...original].reverse();
      service.reorderItems(reversed);

      const stored: TodoItem[] = JSON.parse(localStorage.getItem('todo_items')!);
      expect(stored[0].id).toBe(5);
      expect(stored[4].id).toBe(1);
    });
  });
});
