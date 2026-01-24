export interface PokemonListItem {
  name: string;
  id: number;
  url: string;
  image?: string;
}

export interface PokemonDetail {
  id: number;
  name: string;
  sprite: string;
  sprites: {
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
  types: {
    type: {
      name: string;
    };
  }[];
  height: number;
  weight: number;
  abilities: {
    ability: {
      name: string;
    };
  }[];
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
}
