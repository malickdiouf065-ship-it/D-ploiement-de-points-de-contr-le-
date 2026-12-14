export type Checkpoint = {
  _id: string;
  title: string;
  description: string;
  status: 'À faire' | 'En cours' | 'Terminé';
  order: number;
};
