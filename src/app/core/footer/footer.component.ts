import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Globe, Twitter, Github, Linkedin } from 'lucide-angular';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  
  // Icônes Lucide
  icons = {
    globe: Globe,
    twitter: Twitter,
    github: Github,
    linkedin: Linkedin
  };
}
