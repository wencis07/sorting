import { Injectable } from '@angular/core';
import { Firestore, collection, collectionData, addDoc, deleteDoc, updateDoc, doc, query, where } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { Todo } from './models/todo';

@Injectable({ providedIn: 'root' })
export class TodoService {

  constructor(
    private firestore: Firestore,
    private auth: Auth
  ) {}

  getTodos(): Observable<Todo[]> {
    const uid = this.auth.currentUser?.uid;
    const todosRef = collection(this.firestore, 'todos');
    const q = query(todosRef, where('uid', '==', uid));
    return collectionData(q, { idField: 'id' }) as Observable<Todo[]>;
  }

  addTodo(todo: Omit<Todo, 'id'>): Promise<any> {
    const uid = this.auth.currentUser?.uid;
    const todosRef = collection(this.firestore, 'todos');
    return addDoc(todosRef, { ...todo, uid });
  }

  updateTodo(id: string, data: Partial<Todo>): Promise<void> {
    const docRef = doc(this.firestore, 'todos', id);
    return updateDoc(docRef, data);
  }

  deleteTodo(id: string): Promise<void> {
    const docRef = doc(this.firestore, 'todos', id);
    return deleteDoc(docRef);
  }
}