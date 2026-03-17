import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service'

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [ReactiveFormsModule]
})
export class LoginComponent {

  loginForm: FormGroup;
  showPassword = false;
  submitted = false;
  backendError: string | null = null;

 
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      login: ["administrador@admin.com", [Validators.required, Validators.minLength(3)]],
      password: ["3g('57EA&0P,", [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.submitted = true;
     this.backendError = null;

    if (this.loginForm.invalid) return;

    const { login, password } = this.loginForm.value;

    this.authService.login(login!, password!)
      .subscribe({
        next: () => {
          this.router.navigate(['/admin']);
        },
        error: (err) => {
          console.log(err);
          this.backendError = err.error?.message || 'Error al iniciar sesión';
        }
      });
  }

}
