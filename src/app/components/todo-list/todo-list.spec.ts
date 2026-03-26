import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { TodoListComponent } from './todo-list';
import { TodoService } from '../../services/todo.service';
import { TodoItem } from '../../models/todo-item';

const mockItems: TodoItem[] = [
  { id: 1, title: 'First', description: 'First desc', completed: false },
  { id: 2, title: 'Second', description: 'Second desc', completed: true },
  { id: 3, title: 'Third', description: 'Third desc', completed: false },
];

class MockTodoService {
  private itemsSubject = new BehaviorSubject<TodoItem[]>(mockItems);

  loadItems = vi.fn().mockReturnValue(of(mockItems));
  getItems = vi.fn().mockReturnValue(this.itemsSubject.asObservable());
  addItem = vi.fn().mockReturnValue(of({ id: 4, title: 'New', description: 'New desc', completed: false }));
  toggleCompleted = vi.fn().mockReturnValue(of(undefined));
  reorderItems = vi.fn().mockReturnValue(of(mockItems));

  pushItems(items: TodoItem[]): void {
    this.itemsSubject.next(items);
  }
}

describe('TodoListComponent', () => {
  let component: TodoListComponent;
  let fixture: ComponentFixture<TodoListComponent>;
  let mockTodoService: MockTodoService;

  beforeEach(async () => {
    mockTodoService = new MockTodoService();

    await TestBed.configureTestingModule({
      imports: [TodoListComponent],
      providers: [
        { provide: TodoService, useValue: mockTodoService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initialisation', () => {
    it('should call loadItems on init', () => {
      expect(mockTodoService.loadItems).toHaveBeenCalled();
    });

    it('should call getItems on init', () => {
      expect(mockTodoService.getItems).toHaveBeenCalled();
    });

    it('should assign the items$ observable', () => {
      expect(component.items$).toBeDefined();
    });
  });

  describe('rendering', () => {
    it('should render a todo-list-item for each item', () => {
      const el = fixture.nativeElement as HTMLElement;
      const items = el.querySelectorAll('app-todo-list-item');
      expect(items.length).toBe(3);
    });

    it('should display the empty message when there are no items', () => {
      mockTodoService.pushItems([]);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.empty-message')?.textContent).toContain('No to-do items found.');
    });

    it('should not display the empty message when there are items', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.empty-message')).toBeNull();
    });

    it('should render the heading', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('h1')?.textContent).toBe('To-Do List');
    });
  });

  describe('onItemToggled', () => {
    it('should call toggleCompleted on the service with the item id', () => {
      component.onItemToggled(1);
      expect(mockTodoService.toggleCompleted).toHaveBeenCalledWith(1);
    });
  });

  describe('onItemAdded', () => {
    it('should call addItem on the service with the title and description', () => {
      component.onItemAdded('New task', 'New description');
      expect(mockTodoService.addItem).toHaveBeenCalledWith('New task', 'New description');
    });
  });

  describe('onItemsReordered', () => {
    it('should call reorderItems on the service with the new items array', () => {
      const reordered = [...mockItems].reverse();
      component.onItemsReordered(reordered);
      expect(mockTodoService.reorderItems).toHaveBeenCalledWith(reordered);
    });
  });
});
