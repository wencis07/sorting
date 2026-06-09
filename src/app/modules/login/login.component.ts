import { Component } from '@angular/core';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  email = '';
  password = '';
  errorMessage = '';
  isCreatingAccount = false;

  constructor(private authService: AuthService) {}

  login(): void {
    this.errorMessage = '';
    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter your email and password.';
      return;
    }
    this.authService.login(this.email, this.password)
      .catch(err => {
        if (err.code === 'auth/user-not-found') {
          this.errorMessage = 'No account found. Please create an account first.';
        } else if (err.code === 'auth/wrong-password') {
          this.errorMessage = 'Incorrect password. Please try again.';
        } else {
          this.errorMessage = err.message;
        }
      });
  }

  signup(): void {
  this.errorMessage = '';
  if (!this.email || !this.password) {
    this.errorMessage = 'Please enter your email and password.';
    return;
  }
  if (this.password.length < 6) {
    this.errorMessage = 'Password must be at least 6 characters.';
    return;
  }
  this.authService.signup(this.email, this.password)
    .then(() => {
      // Sign out immediately after creating account
      this.authService.logout().then(() => {
        this.isCreatingAccount = false;
        this.email = '';
        this.password = '';
        this.errorMessage = '';
      });
    })
    .catch(err => {
      if (err.code === 'auth/email-already-in-use') {
        this.errorMessage = 'Email already registered. Please sign in.';
      } else {
        this.errorMessage = err.message;
      }
    });
}
}