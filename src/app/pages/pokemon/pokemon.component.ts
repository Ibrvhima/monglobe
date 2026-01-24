import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LoaderComponent } from '../../shared/loader/loader.component';

interface Pokemon {
  id: number;
  name: string;
  types: string[];
  height: number;
  weight: number;
  abilities: string[];
  stats: {
    hp: number;
    attack: number;
    defense: number;
    speed: number;
    special_attack: number;
    special_defense: number;
  };
  image: string;
  color: string;
  description: string;
}

@Component({
  selector: 'app-pokemon',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoaderComponent],
  templateUrl: './pokemon.component.html'
})
export class PokemonComponent implements OnInit {
  pokemons: Pokemon[] = [];
  filteredPokemons: Pokemon[] = [];
  loading = true;
  searchTerm = '';
  selectedType = 'all';
  selectedPokemon: Pokemon | null = null;
  currentPage = 1;
  pageSize = 20;

  types = [
    'all', 'normal', 'fire', 'water', 'electric', 'grass', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];

  constructor() {}

  ngOnInit(): void {
    console.log('🎮 PokemonComponent initialisé');
    console.log('📊 Nombre total de Pokémon:', this.pokemons.length);
    console.log('🔍 Filtre actif:', this.selectedType);
    console.log('🔍 Terme de recherche:', this.searchTerm);
    console.log('📄 Page actuelle:', this.currentPage);
    console.log('📄 Pokémon filtrés:', this.filteredPokemons.length);
    this.loadPokemons();
  }

  async loadPokemons(): Promise<void> {
    this.loading = true;
    try {
      // Simulation de données Pokémon (remplacer par vrai appel API)
      const mockPokemons: Pokemon[] = [
        {
          id: 1,
          name: 'Bulbizarre',
          types: ['grass', 'poison'],
          height: 0.7,
          weight: 6.9,
          abilities: ['Overgrow', 'Chlorophyll'],
          stats: { hp: 45, attack: 49, defense: 49, speed: 45, special_attack: 65, special_defense: 65 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
          color: '#78C850',
          description: 'Une graine plantée sur son dos dès la naissance grandit avec lui.'
        },
        {
          id: 4,
          name: 'Salamèche',
          types: ['fire'],
          height: 0.6,
          weight: 8.5,
          abilities: ['Blaze', 'Solar Power'],
          stats: { hp: 39, attack: 52, defense: 43, speed: 65, special_attack: 60, special_defense: 50 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
          color: '#F08030',
          description: 'Préfère les endroits chauds. En combat, il crache des flammes.'
        },
        {
          id: 7,
          name: 'Carapuce',
          types: ['water'],
          height: 0.5,
          weight: 9.0,
          abilities: ['Torrent', 'Rain Dish'],
          stats: { hp: 44, attack: 48, defense: 65, speed: 43, special_attack: 50, special_defense: 64 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png',
          color: '#6890F0',
          description: 'Sa carapace durcit avec l\'âge. Il peut cracher des jets d\'eau.'
        },
        {
          id: 25,
          name: 'Pikachu',
          types: ['electric'],
          height: 0.4,
          weight: 6.0,
          abilities: ['Static', 'Lightning Rod'],
          stats: { hp: 35, attack: 55, defense: 40, speed: 90, special_attack: 50, special_defense: 50 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
          color: '#F8D030',
          description: 'Quand plusieurs de ces Pokémon se rassemblent, leur électricité peut créer des orages.'
        },
        {
          id: 94,
          name: 'Ectoplasma',
          types: ['ghost', 'poison'],
          height: 1.5,
          weight: 40.5,
          abilities: ['Levitate'],
          stats: { hp: 60, attack: 65, defense: 60, speed: 110, special_attack: 130, special_defense: 75 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/94.png',
          color: '#705898',
          description: 'Il peut s\'infiltrer n\'importe où sans être détecté car son corps est fait de gaz.'
        },
        {
          id: 143,
          name: 'Ronflex',
          types: ['normal'],
          height: 2.1,
          weight: 460.0,
          abilities: ['Immunity', 'Thick Fat', 'Gluttony'],
          stats: { hp: 160, attack: 110, defense: 65, speed: 30, special_attack: 65, special_defense: 110 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/143.png',
          color: '#A8A878',
          description: 'Très paresseux, il ne fait que manger et dormir. Son estomac peut digérer n\'importe quoi.'
        },
        {
          id: 6,
          name: 'Mélo',
          types: ['fire', 'flying'],
          height: 0.7,
          weight: 9.05,
          abilities: ['Blaze', 'Flamethrow'],
          stats: { hp: 78, attack: 84, defense: 78, speed: 100, special_attack: 109, special_defense: 85 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/6.png',
          color: '#A87C7F',
          description: 'Est capable de voler dans le ciel à grande vitesse.'
        },
        {
          id: 9,
          name: 'Florizarre',
          types: ['fire', 'flying'],
          height: 1.7,
          weight: 19.0,
          abilities: ['Blaze', 'Flamethrow'],
          stats: { hp: 78, attack: 84, defense: 78, speed: 100, special_attack: 109, special_defense: 85 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/9.png',
          color: '#A87C7F',
          description: 'Est capable de voler dans le ciel à grande vitesse.'
        },
        {
          id: 12,
          name: 'Carapuce',
          types: ['water'],
          height: 0.6,
          weight: 9.0,
          abilities: ['Torrent', 'Rain Dish'],
          stats: { hp: 44, attack: 48, defense: 65, speed: 43, special_attack: 50, special_defense: 64 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/12.png',
          color: '#6890F0',
          description: 'Sa carapace durcit avec l\'âge. Il peut cracher des jets d\'eau.'
        },
        {
          id: 15,
          name: 'Abolette',
          types: ['grass', 'poison'],
          height: 0.4,
          weight: 6.9,
          abilities: ['Overgrow', 'Chlorophyll'],
          stats: { hp: 45, attack: 49, defense: 49, speed: 45, special_attack: 65, special_defense: 65 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/15.png',
          color: '#78C850',
          description: 'Une graine plantée sur son dos dès la naissance grandit avec lui.'
        },
        {
          id: 18,
          name: 'Grodastoir',
          types: ['poison', 'ground'],
          height: 0.8,
          weight: 10.9,
          abilities: ['Poison Point', 'Arena Trap'],
          stats: { hp: 45, attack: 65, defense: 65, speed: 35, special_attack: 65, special_defense: 65 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/18.png',
          color: '#A040A0',
          description: 'Se nourrit des déchets et de la terre dans les endroits sombres.'
        },
        {
          id: 27,
          name: 'Mégaflora',
          types: ['psychic', 'fairy'],
          height: 2.0,
          weight: 40.0,
          abilities: ['Synchronize', 'Synchronize'],
          stats: { hp: 70, attack: 75, defense: 65, speed: 80, special_attack: 110, special_defense: 90 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/27.png',
          color: '#F85888',
          description: 'Peut lire dans les esprits des autres grâce à ses capacités psychiques.'
        },
        {
          id: 30,
          name: 'Nocturnin',
          types: ['dark', 'dragon'],
          height: 1.8,
          weight: 903.0,
          abilities: ['Shed Skin', 'Pressure', 'Inner Focus'],
          stats: { hp: 90, attack: 100, defense: 70, speed: 80, special_attack: 110, special_defense: 80 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/30.png',
          color: '#7038F8',
          description: 'Un dragon légendaire avec une puissance phénoménale.'
        },
        {
          id: 31,
          name: 'Dracaufeu',
          types: ['dragon', 'flying'],
          height: 1.8,
          weight: 16.5,
          abilities: ['Shed Skin', 'Pressure', 'Inner Focus'],
          stats: { hp: 91, attack: 134, defense: 95, speed: 80, special_attack: 111, special_defense: 85 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/31.png',
          color: '#7038F8',
          description: 'Un dragon dragon avec une puissance phénoménale.'
        },
        {
          id: 35,
          name: 'Évoli',
          types: ['electric', 'flying'],
          height: 0.4,
          weight: 6.0,
          abilities: ['Static', 'Levitate', 'Motor Drive'],
          stats: { hp: 40, attack: 65, defense: 60, speed: 130, special_attack: 95, special_defense: 80 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/35.png',
          color: '#F8D030',
          description: 'Un Pokémon électrique très rapide qui peut générer de l\'électricité statique.'
        },
        {
          id: 37,
          name: 'Goupix',
          types: ['psychic', 'fairy'],
          height: 0.6,
          weight: 12.0,
          abilities: ['Synchronize', 'Teleport', 'Trace'],
          stats: { hp: 70, attack: 75, defense: 60, speed: 120, special_attack: 110, special_defense: 80 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/37.png',
          color: '#F85888',
          description: 'Un Pokémon psychique qui peut communiquer avec les autres par télépathie mentale.'
        },
        {
          id: 39,
          name: 'Roucool',
          types: ['fighting', 'dark'],
          height: 1.6,
          weight: 70.0,
          abilities: ['Intimidate', 'Keen Eye', 'Steadfast'],
          stats: { hp: 60, attack: 85, defense: 65, speed: 45, special_attack: 85, special_defense: 65 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/39.png',
          color: '#5A5A5A',
          description: 'Un combattant féroce qui frappe les autres avec sa technique de combat.'
        },
        {
          id: 41,
          name: 'Nidoking',
          types: ['poison', 'dark'],
          height: 0.8,
          weight: 54.0,
          abilities: ['Poison Touch', 'Poison Sting', 'Poison Powder'],
          stats: { hp: 45, attack: 80, defense: 100, speed: 30, special_attack: 50, special_defense: 80 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/41.png',
          color: '#5A5A5A',
          description: 'Un Pokémon venimeux qui peut empoisonner les autres avec son venin.'
        },
        {
          id: 43,
          name: 'Feur',
          types: ['fairy', 'psychic'],
          height: 0.4,
          weight: 4.0,
          abilities: ['Cute Charm', 'Cute Voice', 'Sweet Veil'],
          stats: { hp: 40, attack: 45, defense: 40, speed: 50, special_attack: 70, special_defense: 50 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/43.png',
          color: '#EE99AC',
          description: 'Un Pokémon mignon qui peut apaiser les autres avec sa voix mélodieuse.'
        },
        {
          id: 44,
          name: 'Goupix',
          types: ['dragon', 'dark'],
          height: 2.0,
          weight: 120.0,
          abilities: ['Shed Skin', 'Dragon Dance', 'Dragon Dance'],
          stats: { hp: 108, attack: 134, defense: 95, speed: 48, special_attack: 111, special_defense: 85 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/44.png',
          color: '#7038F8',
          description: 'Un dragon légendaire avec une puissance phénoménale.'
        },
        {
          id: 48,
          name: 'Mimique',
          types: ['steel', 'fairy'],
          height: 0.7,
          weight: 210.0,
          abilities: ['Steel', 'Iron Defense', 'Fairy Lock'],
          stats: { hp: 70, attack: 110, defense: 180, speed: 20, special_attack: 80, special_defense: 140 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/48.png',
          color: '#B8B8D0',
          description: 'Un Pokémon en acier avec une défense d\'acier.'
        },
        {
          id: 52,
          name: 'Alakazam',
          types: ['fire', 'flying'],
          height: 1.1,
          weight: 19.0,
          abilities: ['Blaze', 'Flame Body', 'Solar Power'],
          stats: { hp: 78, attack: 84, defense: 78, speed: 60, special_attack: 109, special_defense: 85 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/52.png',
          color: '#F08030',
          description: 'Un Pokémon volant qui aime les combats.'
        },
        {
          id: 54,
          name: 'Mimique',
          types: ['water', 'ice'],
          height: 1.0,
          weight: 22.0,
          abilities: ['Torrent', 'Rain Dish', 'Water Absorb'],
          stats: { hp: 90, attack: 70, defense: 100, speed: 60, special_attack: 70, special_defense: 80 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/54.png',
          color: '#6890F0',
          description: 'Un Pokémon aquatique qui peut absorber les attaques eau.'
        },
        {
          id: 65,
          name: 'Goupix',
          types: ['poison', 'ground'],
          height: 0.4,
          weight: 10.5,
          abilities: ['Poison Touch', 'Poison Sting', 'Poison Powder'],
          stats: { hp: 45, attack: 65, defense: 70, speed: 35, special_attack: 70, special_defense: 80 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/65.png',
          color: '#A040A0',
          description: 'Un Pokémon venimeux qui peut empoisonner les autres avec son venin.'
        },
        {
          id: 68,
          name: 'Machamp',
          types: ['fighting', 'steel'],
          height: 1.6,
          weight: 70.0,
          abilities: ['Guts', 'Iron Defense', 'Focus Energy'],
          stats: { hp: 80, attack: 125, defense: 100, speed: 55, special_attack: 70, special_defense: 90 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/68.png',
          color: '#A8A878',
          description: 'Un Pokémon robuste qui peut supporter les coups puissants.'
        },
        {
          id: 71,
          name: 'Tiracritar',
          types: ['psychic', 'fairy'],
          height: 0.4,
          weight: 19.6,
          abilities: ['Synchronize', 'Telepathy', 'Future Sight'],
          stats: { hp: 70, attack: 85, defense: 75, speed: 95, special_attack: 120, special_defense: 115 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/71.png',
          color: '#F85888',
          description: 'Un Pokémon qui peut voir dans le futur.'
        },
        {
          id: 74,
          name: 'Dracofeu',
          types: ['dragon', 'dark'],
          height: 3.3,
          weight: 293.0,
          abilities: ['Shed Skin', 'Dragon Dance', 'Dragon Dance'],
          stats: { hp: 91, attack: 134, defense: 95, speed: 48, special_attack: 111, special_defense: 107 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/74.png',
          color: '#7038F8',
          description: 'Un dragon légendaire avec une puissance phénoménale.'
        },
        {
          id: 77,
          name: 'Florizarre',
          types: ['fire', 'flying'],
          height: 1.7,
          weight: 90.5,
          abilities: ['Flame Body', 'Flame Body', 'Flame Charge'],
          stats: { hp: 78, attack: 84, defense: 78, speed: 100, special_attack: 109, special_defense: 85 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/77.png',
          color: '#F08030',
          description: 'Un Pokémon qui aime les combats.'
        },
        {
          id: 80,
          name: 'Magnézuma',
          types: ['psychic', 'fairy'],
          height: 0.8,
          weight: 24.0,
          abilities: ['Synchronize', 'Telepathy', 'Future Sight'],
          stats: { hp: 85, attack: 75, defense: 70, speed: 95, special_attack: 120, special_defense: 115 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/80.png',
          color: '#F85888',
          description: 'Un Pokémon qui peut voir dans le futur.'
        },
        {
          id: 83,
          name: 'Méloflo',
          types: ['water', 'dark'],
          height: 1.0,
          weight: 29.0,
          abilities: ['Torrent', 'Rain Dish', 'Water Absorb'],
          stats: { hp: 100, attack: 70, defense: 100, speed: 70, special_attack: 85, special_defense: 100 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/83.png',
          color: '#6890F0',
          description: 'Un Pokémon aquatique qui peut absorber les attaques eau.'
        },
        {
          id: 89,
          name: 'Gardevoir',
          types: ['grass', 'poison'],
          height: 2.0,
          weight: 100.0,
          abilities: ['Overgrow', 'Chlorophyll', 'Razor Leaf'],
          stats: { hp: 100, attack: 100, defense: 100, speed: 50, special_attack: 100, special_defense: 100 },
          image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/89.png',
          color: '#78C850',
          description: 'Une graine plantée sur son dos dès la naissance grandit avec lui.'
        }
      ];

      // Simuler un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.pokemons = mockPokemons;
      this.filteredPokemons = [...this.pokemons];
    } catch (error) {
      console.error('Erreur lors du chargement des Pokémon:', error);
    } finally {
      this.loading = false;
    }
  }

  onSearchChange(): void {
    this.filterPokemons();
  }

  onTypeChange(): void {
    this.filterPokemons();
  }

  filterPokemons(): void {
    console.log('🔍 Début du filtrage - Total:', this.pokemons.length);
    
    let filtered = [...this.pokemons];
    console.log('🔍 Avant filtrage:', filtered.length);

    // Filtrer par recherche
    if (this.searchTerm) {
      console.log('🔍 Application du filtre recherche pour:', this.searchTerm);
      filtered = filtered.filter(pokemon =>
        pokemon.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        pokemon.id.toString().includes(this.searchTerm)
      );
      console.log('🔍 Résultat recherche:', filtered.length);
    }

    // Filtrer par type
    if (this.selectedType !== 'all') {
      console.log('🔍 Application du filtre type:', this.selectedType);
      filtered = filtered.filter(pokemon =>
        pokemon.types.includes(this.selectedType)
      );
      console.log('🔍 Résultat type:', filtered.length);
    }

    this.filteredPokemons = filtered;
    this.currentPage = 1;
    console.log('🔍 Pagination reset - Page 1');
    console.log('🔍 Pokémon finaux:', this.filteredPokemons.length);
  }

  selectPokemon(pokemon: Pokemon): void {
    this.selectedPokemon = pokemon;
  }

  closeDetails(): void {
    this.selectedPokemon = null;
  }

  getStatColor(stat: number): string {
    if (stat >= 100) return 'bg-green-500';
    if (stat >= 80) return 'bg-blue-500';
    if (stat >= 60) return 'bg-yellow-500';
    if (stat >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  }

  getTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      normal: '#A8A878',
      fire: '#F08030',
      water: '#6890F0',
      electric: '#F8D030',
      grass: '#78C850',
      ice: '#98D8D8',
      fighting: '#C03028',
      poison: '#A040A0',
      ground: '#E0C068',
      flying: '#A890F0',
      psychic: '#F85888',
      bug: '#A8B820',
      rock: '#B8A038',
      ghost: '#705898',
      dragon: '#7038F8',
      dark: '#705848',
      steel: '#B8B8D0',
      fairy: '#EE99AC'
    };
    return colors[type] || '#68A090';
  }

  get paginatedPokemons(): Pokemon[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredPokemons.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredPokemons.length / this.pageSize);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  get visiblePages(): number[] {
    const total = this.totalPages;
    const current = this.currentPage;
    const delta = 2;
    const range: number[] = [];

    for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) {
      range.push(i);
    }

    return range;
  }

  // Méthode pour obtenir l'image d'un Pokémon avec fallback
  getPokemonImage(pokemon: Pokemon): string {
    if (!pokemon.image || !pokemon.image) {
      console.warn('⚠️ Image non disponible pour:', pokemon.name);
      return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png';
    }
    return pokemon.image;
  }

  // Gestionnaire d'erreur pour les images
  onImageError(event: any, pokemon: Pokemon): void {
    console.warn('⚠️ Erreur de chargement d\'image pour:', pokemon.name);
    // Remplacer par une image par défaut
    event.target.src = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png';
  }
}
