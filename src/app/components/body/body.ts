import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Employee {
  empid?: number;
  firstname: string;
  lastname: string;
  gender: string;
}

@Component({
  selector: 'app-body',
  imports: [FormsModule,CommonModule],
  templateUrl: './body.html',
  styleUrl: './body.css',
})
export class Body {
  readonly API = 'http://localhost:8080/api/employees';

  employees: Employee[] = [];
  model: Employee = { firstname: '', lastname: '', gender: '' };
  editingId: number | null = null;   // null = add mode; number = edit mode
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.http.get<Employee[]>(this.API).subscribe({
      next: res => { this.employees = res; this.loading = false; },
      error: err => { this.error = 'Failed to load'; this.loading = false; console.error(err); }
    });
  }

  edit(row: Employee): void {
    this.editingId = row.empid ?? null;
    this.model = { firstname: row.firstname, lastname: row.lastname, gender: row.gender };
  }

  reset(): void {
    this.editingId = null;
    this.model = { firstname: '', lastname: '', gender: '' };
  }

  save(): void {
    if (!this.model.firstname || !this.model.lastname || !this.model.gender) return;

    if (this.editingId == null) {
      // ADD
      this.http.post<Employee>(this.API, this.model).subscribe({
        next: created => { this.employees.push(created); this.reset(); },
        error: err => { this.error = 'Create failed'; console.error(err); }
      });
    } else {
      // UPDATE
      this.http.put<Employee>(`${this.API}/${this.editingId}`, this.model).subscribe({
        next: updated => {
          const i = this.employees.findIndex(e => e.empid === this.editingId);
          if (i > -1) this.employees[i] = updated;
          this.reset();
        },
        error: err => { this.error = 'Update failed'; console.error(err); }
      });
    }
  }

  remove(id?: number): void {
    if (!id) return;
    if (!confirm('Delete this employee?')) return;

    this.http.delete(`${this.API}/${id}`).subscribe({
      next: () => { this.employees = this.employees.filter(e => e.empid !== id); },
      error: err => { this.error = 'Delete failed'; console.error(err); }
    });
  }
 
  }


  /*
 employees: any[] = [];
  model: any = { firstname: '', lastname: '', gender: '' };
  editingId: number | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.http.get<any[]>('http://localhost:8080/api/employees').subscribe(res => {
      this.employees = res;
    });
  }

  save() {
    if (!this.model.firstname || !this.model.lastname || !this.model.gender) return;

    if (this.editingId == null) {
      // create
      this.http.post('http://localhost:8080/api/employees', this.model).subscribe(() => {
        this.model = { firstname: '', lastname: '', gender: '' };
        this.loadEmployees();
      });
    } else {
      // update
      this.http.put(`http://localhost:8080/api/employees/${this.editingId}`, this.model)
        .subscribe(() => {
          this.model = { firstname: '', lastname: '', gender: '' };
          this.editingId = null;
          this.loadEmployees();
        });
    }
  }

  edit(emp: any) {
    this.editingId = emp.empid;
    this.model = { firstname: emp.firstname, lastname: emp.lastname, gender: emp.gender };
  }

  delete(id: number) {
    if (!confirm('Delete this employee?')) return;
    this.http.delete(`http://localhost:8080/api/employees/${id}`).subscribe(() => {
      this.loadEmployees();
    });
  }

  reset() {
    this.editingId = null;
    this.model = { firstname: '', lastname: '', gender: '' };
  }
*/

