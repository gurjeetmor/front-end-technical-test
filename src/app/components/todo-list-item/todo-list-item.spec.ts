import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TodoListItemComponent } from './todo-list-item';
import { TodoItem } from '../../models/todo-item';

describe('TodoListItemComponent', () => {
  let component: TodoListItemComponent;
  let fixture: ComponentFixture<TodoListItemComponent>;

  const mockItem: TodoItem = {
    id: 1,
    title: 'Test todo',
    description: 'Test description',
    completed: false,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoListItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoListItemComponent);
    component = fixture.componentInstance;
    component.item = { ...mockItem };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('rendering', () => {
    it('should display the item title', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.todo-title')?.textContent).toBe('Test todo');
    });

    it('should display the item description', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.todo-description')?.textContent).toBe('Test description');
    });

    it('should render an unchecked checkbox for an incomplete item', () => {
      const checkbox = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
      expect(checkbox.checked).toBe(false);
    });

    it('should render a checked checkbox for a completed item', () => {
      component.item = { ...mockItem, completed: true };
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      const checkbox = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
    });

    it('should apply the completed class when item is completed', () => {
      component.item = { ...mockItem, completed: true };
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();

      const li = fixture.nativeElement.querySelector('.todo-item') as HTMLElement;
      expect(li.classList.contains('completed')).toBe(true);
    });

    it('should not apply the completed class when item is incomplete', () => {
      const li = fixture.nativeElement.querySelector('.todo-item') as HTMLElement;
      expect(li.classList.contains('completed')).toBe(false);
    });
  });

  describe('toggled output', () => {
    it('should emit the item id when toggleCompleted is called', () => {
      let emittedId: number | undefined;
      component.toggled.subscribe(id => emittedId = id);

      component.toggleCompleted();

      expect(emittedId).toBe(1);
    });

    it('should emit when the checkbox is clicked', () => {
      let emittedId: number | undefined;
      component.toggled.subscribe(id => emittedId = id);

      const checkbox = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
      checkbox.dispatchEvent(new Event('change'));

      expect(emittedId).toBe(1);
    });
  });
});
