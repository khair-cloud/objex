/**
 * Types TypeScript alignés sur le schéma SQL (supabase/migrations/001_init.sql,
 * lui-même issu de docs/architecture.md §2).
 *
 * Conventions de mapping Postgres -> TS :
 * - uuid                 -> string
 * - text / time          -> string
 * - timestamptz / date   -> string (ISO renvoyé par supabase-js)
 * - numeric              -> number
 * - text[] / int[]       -> string[] / number[]
 * - jsonb                -> Json
 * - colonnes nullables   -> `| null`
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// --- Enums (contraintes CHECK du schéma) ---

export type StatutObjectif = "actif" | "archive";
export type TypeTache = "tache" | "rendez_vous";
export type StatutTache = "a_faire" | "fait";
export type RecurrenceHabitude =
  | "quotidienne"
  | "hebdomadaire"
  | "jours_personnalises";
export type TypeSuiviHabitude = "binaire" | "valeur";
export type SourceTracking = "tache" | "habitude";
export type TypeNote =
  | "processus"
  | "documentation"
  | "idee"
  | "apprentissage"
  | "reference";

// --- Lignes des tables ---

export type Objectif = {
  id: string;
  nom: string;
  description: string | null;
  but: string | null;
  leviers: string[];
  date_creation: string;
  date_fin: string | null;
  statut: StatutObjectif;
  created_at: string;
};

export type Tache = {
  id: string;
  objectif_id: string;
  titre: string;
  description: string | null;
  type: TypeTache;
  date_heure: string | null;
  statut: StatutTache;
  date_completion: string | null;
  created_at: string;
};

export type Habitude = {
  id: string;
  objectif_id: string;
  titre: string;
  recurrence: RecurrenceHabitude;
  jours_personnalises: number[] | null;
  type_suivi: TypeSuiviHabitude;
  unite: string | null;
  heure_planifiee: string | null;
  heure_fin: string | null;
  created_at: string;
};

export type TimeBlock = {
  id: string;
  objectif_id: string | null;
  titre: string;
  date: string;
  heure_debut: string;
  heure_fin: string;
  created_at: string;
};

export type Tracking = {
  id: string;
  source_type: SourceTracking;
  source_id: string;
  date: string;
  valeur: number | null;
  created_at: string;
};

export type Note = {
  id: string;
  objectif_id: string;
  type: TypeNote;
  contenu: string;
  date: string;
  created_at: string;
};

export type Feedback = {
  id: string;
  objectif_id: string;
  semaine_du: string;
  stats_snapshot: Json | null;
  quoi_a_marche: string | null;
  quoi_a_pas_marche: string | null;
  quoi_jai_appris: string | null;
  quoi_ameliorer: string | null;
  quoi_arreter: string | null;
  created_at: string;
};

/**
 * Rend optionnelles les colonnes `Defaults` (celles qui ont une valeur par
 * défaut en SQL) pour la forme `Insert`.
 */
type Insertable<T, Defaults extends keyof T> = Omit<T, Defaults> &
  Partial<Pick<T, Defaults>>;

/**
 * Shape attendue par `createClient<Database>` de supabase-js.
 *
 * `Insert` rend optionnelles les colonnes à valeur par défaut SQL
 * (`id`, `created_at`, `date_creation`, `date`, `leviers`, `statut`, `type`).
 */
export type Database = {
  public: {
    Tables: {
      objectifs: {
        Row: Objectif;
        Insert: Insertable<
          Objectif,
          "id" | "date_creation" | "created_at" | "leviers" | "statut"
        >;
        Update: Partial<Objectif>;
        Relationships: [];
      };
      taches: {
        Row: Tache;
        Insert: Insertable<
          Tache,
          "id" | "created_at" | "type" | "statut"
        >;
        Update: Partial<Tache>;
        Relationships: [];
      };
      habitudes: {
        Row: Habitude;
        Insert: Insertable<Habitude, "id" | "created_at">;
        Update: Partial<Habitude>;
        Relationships: [];
      };
      time_blocks: {
        Row: TimeBlock;
        Insert: Insertable<TimeBlock, "id" | "created_at">;
        Update: Partial<TimeBlock>;
        Relationships: [];
      };
      tracking: {
        Row: Tracking;
        Insert: Insertable<Tracking, "id" | "date" | "created_at">;
        Update: Partial<Tracking>;
        Relationships: [];
      };
      notes: {
        Row: Note;
        Insert: Insertable<Note, "id" | "date" | "created_at">;
        Update: Partial<Note>;
        Relationships: [];
      };
      feedbacks: {
        Row: Feedback;
        Insert: Insertable<Feedback, "id" | "created_at">;
        Update: Partial<Feedback>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
