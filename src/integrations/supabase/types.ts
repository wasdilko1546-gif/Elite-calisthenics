export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          calists_reward: number
          condition_type: string
          condition_value: number
          created_at: string
          description_en: string
          description_ru: string
          icon: string
          id: string
          name_en: string
          name_ru: string
        }
        ComputedFields: never
        Insert: {
          calists_reward?: number
          condition_type: string
          condition_value?: number
          created_at?: string
          description_en: string
          description_ru: string
          icon: string
          id: string
          name_en: string
          name_ru: string
        }
        Update: {
          calists_reward?: number
          condition_type?: string
          condition_value?: number
          created_at?: string
          description_en?: string
          description_ru?: string
          icon?: string
          id?: string
          name_en?: string
          name_ru?: string
        }
        Relationships: []
      }
      ai_chats: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          chat_id: string | null
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id?: string | null
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          chat_id?: string | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "ai_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      cali_quiz_answers: {
        Row: {
          answered_at: string
          id: string
          is_correct: boolean
          question_id: string
          response_seconds: number
          selected_answer: string | null
          session_id: string
          user_id: string
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          id?: string
          is_correct: boolean
          question_id: string
          response_seconds: number
          selected_answer?: string | null
          session_id: string
          user_id: string
          xp_awarded?: number
        }
        Update: {
          answered_at?: string
          id?: string
          is_correct?: boolean
          question_id?: string
          response_seconds?: number
          selected_answer?: string | null
          session_id?: string
          user_id?: string
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "cali_quiz_answers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cali_quiz_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      cali_quiz_sessions: {
        Row: {
          completed_at: string | null
          correct_answers: number
          current_index: number
          id: string
          question_ids: string[]
          question_started_at: string
          started_at: string
          status: string
          total_xp: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          correct_answers?: number
          current_index?: number
          id?: string
          question_ids: string[]
          question_started_at?: string
          started_at?: string
          status?: string
          total_xp?: number
          user_id: string
        }
        Update: {
          completed_at?: string | null
          correct_answers?: number
          current_index?: number
          id?: string
          question_ids?: string[]
          question_started_at?: string
          started_at?: string
          status?: string
          total_xp?: number
          user_id?: string
        }
        Relationships: []
      }
      cali_quiz_stats: {
        Row: {
          achieved_at: string
          correct_answers: number
          quiz_completed: number
          total_answers: number
          total_xp: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achieved_at?: string
          correct_answers?: number
          quiz_completed?: number
          total_answers?: number
          total_xp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          achieved_at?: string
          correct_answers?: number
          quiz_completed?: number
          total_answers?: number
          total_xp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenge30_entries: {
        Row: {
          activities: string
          day: number
          energy: number | null
          id: string
          notes: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activities?: string
          day: number
          energy?: number | null
          id?: string
          notes?: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          activities?: string
          day?: number
          energy?: number | null
          id?: string
          notes?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenge30_reflections: {
        Row: {
          content: string
          id: string
          updated_at: string
          user_id: string
          week: number
        }
        ComputedFields: never
        Insert: {
          content?: string
          id?: string
          updated_at?: string
          user_id: string
          week: number
        }
        Update: {
          content?: string
          id?: string
          updated_at?: string
          user_id?: string
          week?: number
        }
        Relationships: []
      }
      daily_challenge_completions: {
        Row: {
          challenge_id: string
          completed_at: string
          day: string
          difficulty: string
          id: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed_at?: string
          day: string
          difficulty: string
          id?: string
          user_id: string
          xp: number
        }
        Update: {
          challenge_id?: string
          completed_at?: string
          day?: string
          difficulty?: string
          id?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
      duels: {
        Row: {
          accepted_at: string | null
          challenger_id: string
          created_at: string
          days: number
          ends_at: string | null
          exercise_slug: string
          id: string
          opponent_id: string
          stake_calists: number
          status: string
          target_reps: number
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          challenger_id: string
          created_at?: string
          days?: number
          ends_at?: string | null
          exercise_slug: string
          id?: string
          opponent_id: string
          stake_calists?: number
          status?: string
          target_reps?: number
          winner_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          challenger_id?: string
          created_at?: string
          days?: number
          ends_at?: string | null
          exercise_slug?: string
          id?: string
          opponent_id?: string
          stake_calists?: number
          status?: string
          target_reps?: number
          winner_id?: string | null
        }
        Relationships: []
      }
      friendships: {
        Row: {
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          addressee_id: string
          created_at?: string
          id?: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          addressee_id?: string
          created_at?: string
          id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_usd: number
          amount_uzs: number
          click_trans_id: string | null
          created_at: string
          id: string
          merchant_trans_id: string
          paid_at: string | null
          period: string
          plan: string
          prepared_at: string | null
          raw_complete: Json | null
          raw_prepare: Json | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_usd: number
          amount_uzs: number
          click_trans_id?: string | null
          created_at?: string
          id?: string
          merchant_trans_id: string
          paid_at?: string | null
          period: string
          plan: string
          prepared_at?: string | null
          raw_complete?: Json | null
          raw_prepare?: Json | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_usd?: number
          amount_uzs?: number
          click_trans_id?: string | null
          created_at?: string
          id?: string
          merchant_trans_id?: string
          paid_at?: string | null
          period?: string
          plan?: string
          prepared_at?: string | null
          raw_complete?: Json | null
          raw_prepare?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          active_program_name: string | null
          active_program_text: string | null
          age: number | null
          calists_balance: number
          created_at: string
          display_name: string | null
          equipment: string | null
          goal: string | null
          goal_progress: number
          height_cm: number | null
          level: string | null
          max_dips: number | null
          max_pullups: number | null
          max_pushups: number | null
          max_squats: number | null
          onboarded: boolean
          other_exercises: string | null
          plan: string
          plan_expires_at: string | null
          training_days_per_week: number | null
          trial_ends_at: string | null
          trial_used: boolean
          updated_at: string
          user_goal: string | null
          user_id: string
          user_level: string | null
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          active_program_name?: string | null
          active_program_text?: string | null
          age?: number | null
          calists_balance?: number
          created_at?: string
          display_name?: string | null
          equipment?: string | null
          goal?: string | null
          goal_progress?: number
          height_cm?: number | null
          level?: string | null
          max_dips?: number | null
          max_pullups?: number | null
          max_pushups?: number | null
          max_squats?: number | null
          onboarded?: boolean
          other_exercises?: string | null
          plan?: string
          plan_expires_at?: string | null
          training_days_per_week?: number | null
          trial_ends_at?: string | null
          trial_used?: boolean
          updated_at?: string
          user_goal?: string | null
          user_id: string
          user_level?: string | null
          weight_kg?: number | null
        }
        Update: {
          active_program_name?: string | null
          active_program_text?: string | null
          age?: number | null
          calists_balance?: number
          created_at?: string
          display_name?: string | null
          equipment?: string | null
          goal?: string | null
          goal_progress?: number
          height_cm?: number | null
          level?: string | null
          max_dips?: number | null
          max_pullups?: number | null
          max_pushups?: number | null
          max_squats?: number | null
          onboarded?: boolean
          other_exercises?: string | null
          plan?: string
          plan_expires_at?: string | null
          training_days_per_week?: number | null
          trial_ends_at?: string | null
          trial_used?: boolean
          updated_at?: string
          user_goal?: string | null
          user_id?: string
          user_level?: string | null
          weight_kg?: number | null
        }
        Relationships: []
      }
      recovery_logs: {
        Row: {
          created_at: string
          id: string
          log_date: string
          muscle_fatigue: number | null
          notes: string | null
          nutrition_score: number | null
          sleep_hours: number | null
          user_id: string
          wellbeing: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          log_date?: string
          muscle_fatigue?: number | null
          notes?: string | null
          nutrition_score?: number | null
          sleep_hours?: number | null
          user_id: string
          wellbeing?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          log_date?: string
          muscle_fatigue?: number | null
          notes?: string | null
          nutrition_score?: number | null
          sleep_hours?: number | null
          user_id?: string
          wellbeing?: number | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          content: string
          created_at: string
          display_name: string
          id: string
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          display_name: string
          id?: string
          rating: number
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          display_name?: string
          id?: string
          rating?: number
          user_id?: string
        }
        Relationships: []
      }
      season_progress: {
        Row: {
          id: string
          points: number
          reward_claimed: boolean
          season_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          points?: number
          reward_claimed?: boolean
          season_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          points?: number
          reward_claimed?: boolean
          season_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "season_progress_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          description: string | null
          description_ru: string | null
          ends_at: string
          id: string
          name: string
          name_ru: string | null
          point_goal: number
          reward_calists: number
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          description_ru?: string | null
          ends_at: string
          id?: string
          name: string
          name_ru?: string | null
          point_goal?: number
          reward_calists?: number
          starts_at: string
        }
        Update: {
          created_at?: string
          description?: string | null
          description_ru?: string | null
          ends_at?: string
          id?: string
          name?: string
          name_ru?: string | null
          point_goal?: number
          reward_calists?: number
          starts_at?: string
        }
        Relationships: []
      }
      share_rewards: {
        Row: {
          awarded_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string
          id?: string
          user_id: string
        }
        Update: {
          awarded_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      skill_progress: {
        Row: {
          completed_at: string
          id: string
          step_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          step_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          step_id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          id?: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workout_plans: {
        Row: {
          created_at: string
          done: boolean
          id: string
          notes: string | null
          notified_at: string | null
          plan_date: string
          plan_time: string | null
          program_slug: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          id?: string
          notes?: string | null
          notified_at?: string | null
          plan_date: string
          plan_time?: string | null
          program_slug?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          id?: string
          notes?: string | null
          notified_at?: string | null
          plan_date?: string
          plan_time?: string | null
          program_slug?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workout_sets: {
        Row: {
          created_at: string
          exercise_slug: string
          id: string
          order_index: number
          reps: number
          rest_seconds: number | null
          user_id: string
          weight: number | null
          workout_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exercise_slug: string
          id?: string
          order_index?: number
          reps?: number
          rest_seconds?: number | null
          user_id: string
          weight?: number | null
          workout_id: string
        }
        Update: {
          created_at?: string
          exercise_slug?: string
          id?: string
          order_index?: number
          reps?: number
          rest_seconds?: number | null
          user_id?: string
          weight?: number | null
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          name: string | null
          notes: string | null
          program_slug: string | null
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          program_slug?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          program_slug?: string | null
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      xp_events: {
        Row: {
          created_at: string
          id: string
          source: string
          source_key: string
          user_id: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          source: string
          source_key: string
          user_id: string
          xp: number
        }
        Update: {
          created_at?: string
          id?: string
          source?: string
          source_key?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_paid_subscription: {
        Args: { _payment_id: string }
        Returns: undefined
      }
      check_and_unlock_achievements: {
        Args: Record<PropertyKey, never>
        Returns: {
          achievement_id: string
          calists_awarded: number
        }[]
      }
      claim_season_reward: { Args: { _season_id: string }; Returns: number }
      claim_share_reward: {
        Args: Record<PropertyKey, never>
        Returns: {
          awarded: number
          new_balance: number
        }[]
      }
      complete_daily_challenge: {
        Args: { _difficulty: string }
        Returns: number
      }
      complete_workout: { Args: { _workout_id: string }; Returns: number }
      current_effective_plan: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      duel_scores: {
        Args: { _duel_id: string }
        Returns: {
          challenger_score: number
          opponent_score: number
        }[]
      }
      finish_duel: { Args: { _duel_id: string }; Returns: string }
      get_cali_quiz_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          correct_answers: number
          display_name: string
          place: number
          quiz_completed: number
          total_xp: number
          user_id: string
        }[]
      }
      get_my_athlete_xp: {
        Args: Record<PropertyKey, never>
        Returns: {
          achievements_xp: number
          events_xp: number
          streak_xp: number
          total_xp: number
          workouts_xp: number
        }[]
      }
      get_my_cali_quiz_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          correct_answers: number
          quiz_completed: number
          quiz_rank: number
          total_answers: number
          total_xp: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      purchase_plan: {
        Args: { _period: string; _plan: string }
        Returns: {
          active_program_name: string | null
          active_program_text: string | null
          age: number | null
          calists_balance: number
          created_at: string
          display_name: string | null
          equipment: string | null
          goal: string | null
          goal_progress: number
          height_cm: number | null
          level: string | null
          max_dips: number | null
          max_pullups: number | null
          max_pushups: number | null
          max_squats: number | null
          onboarded: boolean
          other_exercises: string | null
          plan: string
          plan_expires_at: string | null
          training_days_per_week: number | null
          trial_ends_at: string | null
          trial_used: boolean
          updated_at: string
          user_goal: string | null
          user_id: string
          user_level: string | null
          weight_kg: number | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_cali_quiz_answer: {
        Args: {
          _is_correct: boolean
          _question_id: string
          _response_seconds: number
          _selected_answer: string
          _session_id: string
          _user_id: string
          _xp: number
        }
        Returns: Json
      }
      reset_achievements_cycle: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      start_trial: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_program_name: string | null
          active_program_text: string | null
          age: number | null
          calists_balance: number
          created_at: string
          display_name: string | null
          equipment: string | null
          goal: string | null
          goal_progress: number
          height_cm: number | null
          level: string | null
          max_dips: number | null
          max_pullups: number | null
          max_pushups: number | null
          max_squats: number | null
          onboarded: boolean
          other_exercises: string | null
          plan: string
          plan_expires_at: string | null
          training_days_per_week: number | null
          trial_ends_at: string | null
          trial_used: boolean
          updated_at: string
          user_goal: string | null
          user_id: string
          user_level: string | null
          weight_kg: number | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      sync_season_progress: {
        Args: Record<PropertyKey, never>
        Returns: {
          points: number
          season_id: string
        }[]
      }
      toggle_skill_step: { Args: { _step_id: string }; Returns: boolean }
      upgrade_plan_with_calists: {
        Args: { _cost: number; _days: number; _plan: string }
        Returns: {
          active_program_name: string | null
          active_program_text: string | null
          age: number | null
          calists_balance: number
          created_at: string
          display_name: string | null
          equipment: string | null
          goal: string | null
          goal_progress: number
          height_cm: number | null
          level: string | null
          max_dips: number | null
          max_pullups: number | null
          max_pushups: number | null
          max_squats: number | null
          onboarded: boolean
          other_exercises: string | null
          plan: string
          plan_expires_at: string | null
          training_days_per_week: number | null
          trial_ends_at: string | null
          trial_used: boolean
          updated_at: string
          user_goal: string | null
          user_id: string
          user_level: string | null
          weight_kg: number | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
