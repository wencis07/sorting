import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Todo } from '../../models/todo';
import { TodoService } from '../../todo.service';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-todolist',
  templateUrl: './todolist.component.html',
  styleUrls: ['./todolist.component.css']
})
export class TodolistComponent implements OnInit {

  todos: Todo[] = [];
  taskForm: any;
  filter: 'all' | 'active' | 'done' | 'overdue' = 'all';
  sortOrder: 'newest' | 'oldest' = 'newest';
  searchQuery = '';

  constructor(
    private formBuilder: FormBuilder,
    private todoService: TodoService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.todoService.getTodos().subscribe({
      next: (todos: Todo[]) => {
        this.todos = todos;
      },
      error: (err) => {
        console.error('Firestore error:', err);
      }
    });
    
    this.taskForm = this.formBuilder.group({
      title: '',
      date: '',
      priority: 'Medium',
      imageUrl: ''
    });
  }

  get today(): string {
    return new Date().toISOString().split('T')[0];
  }

  isOverdue(todo: Todo): boolean {
    return !todo.done && !!todo.date && todo.date < this.today;
  }

  get totalTasks(): number { return this.todos.length; }
  get activeTasks(): number { return this.todos.filter(t => !t.done && !this.isOverdue(t)).length; }
  get doneTasks(): number { return this.todos.filter(t => t.done).length; }
  get overdueTasks(): number { return this.todos.filter(t => this.isOverdue(t)).length; }

  get filteredTodos(): Todo[] {
    let list = [...this.todos];

    if (this.filter === 'active') {
      list = list.filter(t => !t.done && !this.isOverdue(t));
    } else if (this.filter === 'done') {
      list = list.filter(t => t.done);
    } else if (this.filter === 'overdue') {
      list = list.filter(t => this.isOverdue(t));
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(t => t.title.toLowerCase().includes(q));
    }

    list.sort((a, b) =>
      this.sortOrder === 'newest'
        ? b.id.localeCompare(a.id)
        : a.id.localeCompare(b.id)
    );

    return list;
  }

  toLower(value: string): string {
    return value ? value.toLowerCase() : '';
  }

  add(values: any): void {
    if (!values.title) return;

    const today = this.today;
    let status = 'Active';
    if (values.date && values.date < today) {
      status = 'Overdue';
    }

    const newTodo: Omit<Todo, 'id'> = {
      uid: '',
      title: values.title,
      date: values.date,
      priority: values.priority,
      imageUrl: values.imageUrl,
      done: false,
      status: status
    };

    this.todoService.addTodo(newTodo);
    this.taskForm.patchValue({ title: '', date: '', priority: 'Medium', imageUrl: '' });
  }

  markDone(id: string): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      const today = this.today;
      let status = 'Active';

      if (!todo.done) {
        status = 'Done';
      } else if (todo.date && todo.date < today) {
        status = 'Overdue';
      }

      this.todoService.updateTodo(id, {
        done: !todo.done,
        status: status
      });
    }
  }

  delete(id: string): void {
    this.todoService.deleteTodo(id);
  }

  editTodo(todo: Todo): void {
    this.taskForm.patchValue({
      title: todo.title,
      date: todo.date,
      priority: todo.priority,
      imageUrl: todo.imageUrl
    });
    this.delete(todo.id);
  }

  signOut(): void {
    this.authService.logout();
  }
}