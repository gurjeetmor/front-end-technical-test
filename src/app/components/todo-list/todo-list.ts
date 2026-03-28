import { Component, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Observable, take } from 'rxjs';
import { TodoItem } from '../../models/todo-item';
import { TodoService } from '../../services/todo.service';
import { TodoListItemComponent } from '../todo-list-item/todo-list-item';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.html',
  styleUrl: './todo-list.css',
  imports: [TodoListItemComponent, AsyncPipe, FormsModule]
})
export class TodoListComponent implements OnInit {
  items$!: Observable<TodoItem[]>;
  todoTitle: string = '';
  todoDescription: string = '';

  constructor(private readonly todoService: TodoService) { }

  ngOnInit(): void {
    this.todoService.loadItems().pipe(take(1)).subscribe();
    this.items$ = this.todoService.getItems();
  }

  onItemToggled(id: number): void {
    this.todoService.toggleCompleted(id);
  }

  onItemAdded(title: string, description: string): void {
    if (title.trim()) {
      this.todoService.addItem(title, description);
      //Reset fields
      this.todoTitle = '';
      this.todoDescription = '';
    }
  }

  onItemsReordered(items: TodoItem[]): void {
    this.todoService.reorderItems(items);
  }
}
