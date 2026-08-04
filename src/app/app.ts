import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TeamService } from './services/team.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  public teamService = inject(TeamService);
}
