import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from '../../services/todo.service';
import { inject } from '@angular/core';
import { signal } from '@angular/core';
import { Todo } from '../../models/todo.model';

@Component({
  selector: 'app-todo-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css',
})

export class TodoListComponent {
  private todoService = inject(TodoService);
  todos = signal<Todo[]>([]);

  editingId = signal<number | null>(null);
  editTitle:string = '';
  newTodoTitle: string = '';

  constructor() {
    this.loadTodos();
  }

  loadTodos() {
    this.todoService.getTodos().subscribe((data: Todo[]) => {
      this.todos.set(data);
    });
  }

  addTodo(){
    if(this.newTodoTitle.trim()){
      const newTodo = {
        title: this.newTodoTitle.trim(),
        completed: false
      };
      this.todoService.addTodo(newTodo).subscribe(()=>{
        this.loadTodos();
        this.newTodoTitle = '';
      })
    }
  }

  toggleTodo(todo: Todo){
    const updatedTodo = {
      ...todo,
      completed: !todo.completed
    };
    this.todoService.updateTodo(updatedTodo).subscribe(()=>{
      this.loadTodos();
    });
  }

  deleteTodo(id: number){
    this.todoService.deleteTodo(id).subscribe(()=>{
      this.loadTodos();
    })
  }

  startEdit(todo: Todo) {
    this.editingId.set(todo.id!);
    this.editTitle = todo.title;
  }

  saveEdit(id: number) {
    if (this.editTitle.trim()) {
      const updatedTodo = {
        id,
        title: this.editTitle.trim(),
        completed: this.todos().find(t => t.id === id)?.completed || false
      };
      this.todoService.updateTodo(updatedTodo).subscribe(() => {
        this.loadTodos();
        this.editingId.set(null);
      });
    } else {
      // If empty, cancel edit
      this.cancelEdit();
    }
  }

  cancelEdit() {
    this.editingId.set(null);
    this.editTitle = '';
  }

}
