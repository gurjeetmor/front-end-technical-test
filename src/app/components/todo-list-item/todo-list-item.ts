import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TodoItem } from '../../models/todo-item';

@Component({
  selector: 'app-todo-list-item',
  templateUrl: './todo-list-item.html',
  styleUrl: './todo-list-item.css'
})
export class TodoListItemComponent {
  @Input({ required: true }) item!: TodoItem;
  @Output() toggled = new EventEmitter<number>();

  toggleCompleted(): void {
    this.toggled.emit(this.item.id);
  }
}
