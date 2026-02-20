import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { FormRegistroComponent } from "./form-registro/form-registro.component";

@Component({
  selector: "app-estadias",
  standalone: true,
  imports: [CommonModule, FormsModule, FormRegistroComponent],
  templateUrl: "./estadias.component.html",
  styleUrls: ["./estadias.component.scss"],
})
export class EstadiasComponent {
}