import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Todo } from 'src/app/models/todo';

@Component({
  selector: 'app-todolist',
  templateUrl: './todolist.component.html',
  styleUrls: ['./todolist.component.css'],
})
export class TodolistComponent implements OnInit {
  todos: Todo[] = [];

  constructor(private formBuilder: FormBuilder) {}

  taskForm: any;

  ngOnInit(): void {
    const savedtodos = localStorage.getItem('todos');
    this.todos = savedtodos ? JSON.parse(savedtodos) : [];

    this.taskForm = this.formBuilder.group({
      title: '',
      description: '',
    });
  }

  add(values: any) {
    const newId = new Date().toISOString();

    const newTodo: Todo = {
      id: newId,
      title: values.title,
      description: values.description,
      date: new Date().toISOString().substring(0, 10),
    };

    this.todos.push(newTodo);

    localStorage.setItem('todos', JSON.stringify(this.todos));
  }

  delete(i: string): void {
    const index = this.todos.findIndex((todo) => todo.id === i);

    if (index !== -1) {
      this.todos.splice(index, 1);
    }

    localStorage.setItem('todos', JSON.stringify(this.todos));
  }
}
