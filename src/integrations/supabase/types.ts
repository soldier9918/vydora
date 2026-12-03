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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_hidden_users: {
        Row: {
          hidden_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          hidden_at?: string
          user_id: string
        }
        Update: {
          hidden_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_test_accounts: {
        Row: {
          ai_eligible: boolean
          balance: number
          mode: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_eligible?: boolean
          balance?: number
          mode?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_eligible?: boolean
          balance?: number
          mode?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_test_credit_log: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_credit_requests: {
        Row: {
          amount: number
          created_at: string
          reason: string
          request_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          reason: string
          request_key: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          reason?: string
          request_key?: string
          user_id?: string
        }
        Relationships: []
      }
      ambient_config: {
        Row: {
          id: boolean
          max_sound_minutes: number
          max_upload_mb: number
          updated_at: string
          user_storage_mb: number
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          max_sound_minutes?: number
          max_upload_mb?: number
          updated_at?: string
          user_storage_mb?: number
        }
        Update: {
          id?: boolean
          max_sound_minutes?: number
          max_upload_mb?: number
          updated_at?: string
          user_storage_mb?: number
        }
        Relationships: []
      }
      ambient_library_sounds: {
        Row: {
          audio_path: string
          category: string
          content_type: string
          created_at: string
          description: string
          disabled: boolean
          duration_seconds: number
          id: string
          is_public: boolean
          size_bytes: number
          tags: string[]
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          audio_path: string
          category: string
          content_type: string
          created_at?: string
          description?: string
          disabled?: boolean
          duration_seconds: number
          id?: string
          is_public?: boolean
          size_bytes: number
          tags?: string[]
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          audio_path?: string
          category?: string
          content_type?: string
          created_at?: string
          description?: string
          disabled?: boolean
          duration_seconds?: number
          id?: string
          is_public?: boolean
          size_bytes?: number
          tags?: string[]
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      ambient_projects: {
        Row: {
          aspect_ratio: string
          audio_mode: string
          background: NonNullable<Json>
          created_at: string
          duration_seconds: number
          extras: NonNullable<Json>
          id: string
          title: string
          tracks: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: string
          audio_mode?: string
          background?: NonNullable<Json>
          created_at?: string
          duration_seconds?: number
          extras?: NonNullable<Json>
          id?: string
          title?: string
          tracks?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Update: {
          aspect_ratio?: string
          audio_mode?: string
          background?: NonNullable<Json>
          created_at?: string
          duration_seconds?: number
          extras?: NonNullable<Json>
          id?: string
          title?: string
          tracks?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ambient_sound_rights: {
        Row: {
          license_status: string
          notes: string
          reviewed_by: string | null
          sound_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          license_status?: string
          notes?: string
          reviewed_by?: string | null
          sound_id: string
          updated_at?: string
        }
        Update: {
          license_status?: string
          notes?: string
          reviewed_by?: string | null
          sound_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ambient_sound_rights_sound_id_fkey"
            columns: ["sound_id"]
            isOneToOne: true
            referencedRelation: "ambient_library_sounds"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          allow_dismiss: boolean
          audience: string
          created_at: string
          ends_at: string | null
          id: string
          is_active: boolean
          link_text: string | null
          link_url: string | null
          message: string
          starts_at: string | null
          tone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_dismiss?: boolean
          audience?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          link_text?: string | null
          link_url?: string | null
          message: string
          starts_at?: string | null
          tone?: string
          updated_at?: string
        }
        Update: {
          allow_dismiss?: boolean
          audience?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          link_text?: string | null
          link_url?: string | null
          message?: string
          starts_at?: string | null
          tone?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_flags: {
        Row: {
          enabled: boolean
          key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      autopilot_plans: {
        Row: {
          cloud: boolean
          create_on: string
          created_at: string
          id: string
          note: string | null
          publish_consent: boolean
          publish_on: string | null
          settings: NonNullable<Json>
          status: string
          topic: string
          user_id: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          cloud?: boolean
          create_on: string
          created_at?: string
          id?: string
          note?: string | null
          publish_consent?: boolean
          publish_on?: string | null
          settings?: NonNullable<Json>
          status?: string
          topic: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          cloud?: boolean
          create_on?: string
          created_at?: string
          id?: string
          note?: string | null
          publish_consent?: boolean
          publish_on?: string | null
          settings?: NonNullable<Json>
          status?: string
          topic?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: []
      }
      autopilot_runs: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          locked_by: string | null
          locked_until: string | null
          plan_id: string
          render_job_id: string | null
          run_after: string
          status: string
          updated_at: string
          user_id: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          locked_by?: string | null
          locked_until?: string | null
          plan_id: string
          render_job_id?: string | null
          run_after?: string
          status?: string
          updated_at?: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          id?: string
          locked_by?: string | null
          locked_until?: string | null
          plan_id?: string
          render_job_id?: string | null
          run_after?: string
          status?: string
          updated_at?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "autopilot_runs_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: true
            referencedRelation: "autopilot_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_config: {
        Row: {
          id: boolean
          live: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          live?: boolean
          updated_at?: string
        }
        Update: {
          id?: boolean
          live?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      character_projects: {
        Row: {
          aspect_ratio: string
          created_at: string
          id: string
          mode: string
          scenes: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
          video_id: string | null
          voice: string
        }
        ComputedFields: never
        Insert: {
          aspect_ratio?: string
          created_at?: string
          id?: string
          mode?: string
          scenes?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          video_id?: string | null
          voice?: string
        }
        Update: {
          aspect_ratio?: string
          created_at?: string
          id?: string
          mode?: string
          scenes?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          video_id?: string | null
          voice?: string
        }
        Relationships: []
      }
      characters: {
        Row: {
          created_at: string
          description: string
          id: string
          images: NonNullable<Json>
          name: string
          traits: string
          updated_at: string
          user_id: string
          voice: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          images?: NonNullable<Json>
          name: string
          traits?: string
          updated_at?: string
          user_id?: string
          voice?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          images?: NonNullable<Json>
          name?: string
          traits?: string
          updated_at?: string
          user_id?: string
          voice?: string | null
        }
        Relationships: []
      }
      community_creators: {
        Row: {
          avatar_url: string | null
          bio: string
          channel_name: string
          channel_url: string
          consent_withdrawn_at: string | null
          created_at: string
          display_name: string
          slug: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string
          channel_name?: string
          channel_url?: string
          consent_withdrawn_at?: string | null
          created_at?: string
          display_name?: string
          slug?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          channel_name?: string
          channel_url?: string
          consent_withdrawn_at?: string | null
          created_at?: string
          display_name?: string
          slug?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_reports: {
        Row: {
          created_at: string
          details: string
          id: string
          reason: string
          reporter_id: string
          status: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          id?: string
          reason: string
          reporter_id: string
          status?: string
          submission_id: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          reason?: string
          reporter_id?: string
          status?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_reports_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "community_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      community_submissions: {
        Row: {
          category: string
          consent_at: string
          consent_text: string
          created_at: string
          description: string
          featured: boolean
          id: string
          is_short: boolean
          review_note: string | null
          reviewed_at: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
          verified_vydora: boolean
          video_id: string | null
          withdrawn_at: string | null
          youtube_video_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          consent_at: string
          consent_text: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          is_short?: boolean
          review_note?: string | null
          reviewed_at?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
          verified_vydora?: boolean
          video_id?: string | null
          withdrawn_at?: string | null
          youtube_video_id: string
        }
        Update: {
          category?: string
          consent_at?: string
          consent_text?: string
          created_at?: string
          description?: string
          featured?: boolean
          id?: string
          is_short?: boolean
          review_note?: string | null
          reviewed_at?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
          verified_vydora?: boolean
          video_id?: string | null
          withdrawn_at?: string | null
          youtube_video_id?: string
        }
        Relationships: []
      }
      conversion_checkouts: {
        Row: {
          amount_pence: number | null
          created_at: string
          currency: string | null
          expires_at: string | null
          first_touch: Json | null
          id: string
          latest_touch: Json | null
          livemode: boolean
          origin: string
          product: string
          session_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_pence?: number | null
          created_at?: string
          currency?: string | null
          expires_at?: string | null
          first_touch?: Json | null
          id: string
          latest_touch?: Json | null
          livemode: boolean
          origin?: string
          product: string
          session_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount_pence?: number | null
          created_at?: string
          currency?: string | null
          expires_at?: string | null
          first_touch?: Json | null
          id?: string
          latest_touch?: Json | null
          livemode?: boolean
          origin?: string
          product?: string
          session_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      conversion_events: {
        Row: {
          amount_pence: number | null
          event_key: string
          event_name: string
          id: string
          occurred_at: string
          origin: string
          product: string | null
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_pence?: number | null
          event_key: string
          event_name: string
          id?: string
          occurred_at?: string
          origin?: string
          product?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_pence?: number | null
          event_key?: string
          event_name?: string
          id?: string
          occurred_at?: string
          origin?: string
          product?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      conversion_payments: {
        Row: {
          amount_pence: number | null
          billing_reason: string | null
          checkout_id: string | null
          currency: string | null
          disputed_pence: number
          id: string
          livemode: boolean
          origin: string
          paid_at: string
          payment_intent_id: string | null
          product: string
          refunded_pence: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_pence?: number | null
          billing_reason?: string | null
          checkout_id?: string | null
          currency?: string | null
          disputed_pence?: number
          id: string
          livemode: boolean
          origin?: string
          paid_at: string
          payment_intent_id?: string | null
          product: string
          refunded_pence?: number
          user_id: string
        }
        Update: {
          amount_pence?: number | null
          billing_reason?: string | null
          checkout_id?: string | null
          currency?: string | null
          disputed_pence?: number
          id?: string
          livemode?: boolean
          origin?: string
          paid_at?: string
          payment_intent_id?: string | null
          product?: string
          refunded_pence?: number
          user_id?: string
        }
        Relationships: []
      }
      conversion_sessions: {
        Row: {
          first_touch: Json | null
          id: string
          latest_touch: Json | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          first_touch?: Json | null
          id: string
          latest_touch?: Json | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          first_touch?: Json | null
          id?: string
          latest_touch?: Json | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      coupon_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          credits: number
          expires_at: string | null
          max_uses: number
          used_count: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          credits: number
          expires_at?: string | null
          max_uses?: number
          used_count?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          credits?: number
          expires_at?: string | null
          max_uses?: number
          used_count?: number
        }
        Relationships: []
      }
      coupon_redemptions: {
        Row: {
          code: string
          redeemed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          redeemed_at?: string
          user_id: string
        }
        Update: {
          code?: string
          redeemed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "coupon_codes"
            referencedColumns: ["code"]
          },
        ]
      }
      credit_accounts: {
        Row: {
          created_at: string
          free_credit_reconciled_at: string | null
          free_credit_review: string | null
          referral_code: string
          referred_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          free_credit_reconciled_at?: string | null
          free_credit_review?: string | null
          referral_code: string
          referred_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          free_credit_reconciled_at?: string | null
          free_credit_review?: string | null
          referral_code?: string
          referred_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      credit_ledger: {
        Row: {
          amount: number
          billing_reason: string | null
          created_at: string
          id: string
          livemode: boolean | null
          paid_net_pence: number | null
          reason: string
          stripe_invoice_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          billing_reason?: string | null
          created_at?: string
          id?: string
          livemode?: boolean | null
          paid_net_pence?: number | null
          reason: string
          stripe_invoice_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          billing_reason?: string | null
          created_at?: string
          id?: string
          livemode?: boolean | null
          paid_net_pence?: number | null
          reason?: string
          stripe_invoice_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          category: string
          created_at: string
          email: string | null
          id: string
          message: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          email?: string | null
          id?: string
          message: string
          status?: string
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      live_activation_audit: {
        Row: {
          activated_at: string
          adjustments: number
          admin_id: string
          details: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string
          adjustments: number
          admin_id: string
          details?: NonNullable<Json>
          id?: string
        }
        Update: {
          activated_at?: string
          adjustments?: number
          admin_id?: string
          details?: NonNullable<Json>
          id?: string
        }
        Relationships: []
      }
      price_alerts: {
        Row: {
          adults: number
          cabin: string
          created_at: string | null
          current_price: number | null
          depart_date: string
          from_iata: string
          id: string
          return_date: string | null
          session_id: string
          target_price: number | null
          to_iata: string
        }
        ComputedFields: never
        Insert: {
          adults?: number
          cabin?: string
          created_at?: string | null
          current_price?: number | null
          depart_date: string
          from_iata: string
          id?: string
          return_date?: string | null
          session_id: string
          target_price?: number | null
          to_iata: string
        }
        Update: {
          adults?: number
          cabin?: string
          created_at?: string | null
          current_price?: number | null
          depart_date?: string
          from_iata?: string
          id?: string
          return_date?: string | null
          session_id?: string
          target_price?: number | null
          to_iata?: string
        }
        Relationships: []
      }
      processed_stripe_events: {
        Row: {
          event_id: string
          event_type: string
          processed_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          processed_at?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          processed_at?: string
        }
        Relationships: []
      }
      render_job_events: {
        Row: {
          created_at: string
          id: number
          job_id: string
          level: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          job_id: string
          level?: string
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          job_id?: string
          level?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "render_job_events_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "render_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      render_jobs: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          credits_charged: number
          credits_refunded: boolean
          error: string | null
          id: string
          idempotency_key: string
          kind: string
          locked_by: string | null
          locked_until: string | null
          max_attempts: number
          output_path: string | null
          plan_id: string | null
          progress: number
          publish: boolean
          publish_at: string | null
          run_after: string
          scene_cursor: number
          size_bytes: number | null
          status: string
          updated_at: string
          user_id: string
          video_id: string
          youtube_bytes_sent: number
          youtube_session_url: string | null
          youtube_video_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          credits_charged?: number
          credits_refunded?: boolean
          error?: string | null
          id?: string
          idempotency_key: string
          kind?: string
          locked_by?: string | null
          locked_until?: string | null
          max_attempts?: number
          output_path?: string | null
          plan_id?: string | null
          progress?: number
          publish?: boolean
          publish_at?: string | null
          run_after?: string
          scene_cursor?: number
          size_bytes?: number | null
          status?: string
          updated_at?: string
          user_id: string
          video_id: string
          youtube_bytes_sent?: number
          youtube_session_url?: string | null
          youtube_video_id?: string | null
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          credits_charged?: number
          credits_refunded?: boolean
          error?: string | null
          id?: string
          idempotency_key?: string
          kind?: string
          locked_by?: string | null
          locked_until?: string | null
          max_attempts?: number
          output_path?: string | null
          plan_id?: string | null
          progress?: number
          publish?: boolean
          publish_at?: string | null
          run_after?: string
          scene_cursor?: number
          size_bytes?: number | null
          status?: string
          updated_at?: string
          user_id?: string
          video_id?: string
          youtube_bytes_sent?: number
          youtube_session_url?: string | null
          youtube_video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "render_jobs_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "autopilot_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "render_jobs_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      user_ambient_sounds: {
        Row: {
          audio_path: string
          content_type: string
          created_at: string
          duration_seconds: number
          id: string
          name: string
          rights_confirmed_at: string
          settings: NonNullable<Json>
          size_bytes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_path: string
          content_type: string
          created_at?: string
          duration_seconds: number
          id?: string
          name: string
          rights_confirmed_at: string
          settings?: NonNullable<Json>
          size_bytes: number
          user_id: string
        }
        Update: {
          audio_path?: string
          content_type?: string
          created_at?: string
          duration_seconds?: number
          id?: string
          name?: string
          rights_confirmed_at?: string
          settings?: NonNullable<Json>
          size_bytes?: number
          user_id?: string
        }
        Relationships: []
      }
      user_brand_cards: {
        Row: {
          cards: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cards?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          cards?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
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
      user_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          current_period_end: string | null
          livemode: boolean
          plan_tier: string | null
          price_id: string | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          current_period_end?: string | null
          livemode?: boolean
          plan_tier?: string | null
          price_id?: string | null
          status?: string
          stripe_customer_id: string
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          current_period_end?: string | null
          livemode?: boolean
          plan_tier?: string | null
          price_id?: string | null
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_exports: {
        Row: {
          completed_at: string | null
          content_type: string | null
          created_at: string
          credits_charged: number
          error_message: string | null
          failed_at: string | null
          format: string
          id: string
          path: string | null
          quality: string
          refunded: boolean
          size_bytes: number | null
          status: string
          user_id: string
          version_hash: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          content_type?: string | null
          created_at?: string
          credits_charged?: number
          error_message?: string | null
          failed_at?: string | null
          format: string
          id?: string
          path?: string | null
          quality: string
          refunded?: boolean
          size_bytes?: number | null
          status?: string
          user_id: string
          version_hash: string
          video_id: string
        }
        Update: {
          completed_at?: string | null
          content_type?: string | null
          created_at?: string
          credits_charged?: number
          error_message?: string | null
          failed_at?: string | null
          format?: string
          id?: string
          path?: string | null
          quality?: string
          refunded?: boolean
          size_bytes?: number | null
          status?: string
          user_id?: string
          version_hash?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_exports_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_scenes: {
        Row: {
          audio_path: string | null
          clip_credit: string | null
          clip_job_id: string | null
          clip_path: string | null
          created_at: string
          heading: string
          id: string
          image_path: string | null
          initial_narration: string | null
          narration: string
          position: number
          user_id: string
          video_id: string
          visual_prompt: string
          web_url: string | null
        }
        ComputedFields: never
        Insert: {
          audio_path?: string | null
          clip_credit?: string | null
          clip_job_id?: string | null
          clip_path?: string | null
          created_at?: string
          heading?: string
          id?: string
          image_path?: string | null
          initial_narration?: string | null
          narration: string
          position: number
          user_id: string
          video_id: string
          visual_prompt: string
          web_url?: string | null
        }
        Update: {
          audio_path?: string | null
          clip_credit?: string | null
          clip_job_id?: string | null
          clip_path?: string | null
          created_at?: string
          heading?: string
          id?: string
          image_path?: string | null
          initial_narration?: string | null
          narration?: string
          position?: number
          user_id?: string
          video_id?: string
          visual_prompt?: string
          web_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_scenes_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      videos: {
        Row: {
          accent: string
          aspect_ratio: string
          caption_color: string
          caption_font: string
          caption_size: string
          caption_style: string
          created_at: string
          description: string | null
          id: string
          kind: string
          logo_opacity: number
          logo_path: string | null
          logo_position: string
          motion_enabled: boolean
          motion_type: string
          music_ducking: boolean
          music_enabled: boolean
          music_mood: string
          music_path: string | null
          music_volume: number
          narration_speed: number
          quality: string
          seo: Json | null
          sfx_enabled: boolean
          sfx_type: string
          sfx_volume: number
          source_url: string | null
          sources: Json | null
          style: string
          target_seconds: number | null
          thumbnail_path: string | null
          title: string
          tone: string
          topic: string
          transition_enabled: boolean
          transition_type: string
          updated_at: string
          user_id: string
          voice: string
          voice_cast: Json | null
        }
        ComputedFields: never
        Insert: {
          accent?: string
          aspect_ratio?: string
          caption_color?: string
          caption_font?: string
          caption_size?: string
          caption_style?: string
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          logo_opacity?: number
          logo_path?: string | null
          logo_position?: string
          motion_enabled?: boolean
          motion_type?: string
          music_ducking?: boolean
          music_enabled?: boolean
          music_mood?: string
          music_path?: string | null
          music_volume?: number
          narration_speed?: number
          quality?: string
          seo?: Json | null
          sfx_enabled?: boolean
          sfx_type?: string
          sfx_volume?: number
          source_url?: string | null
          sources?: Json | null
          style?: string
          target_seconds?: number | null
          thumbnail_path?: string | null
          title?: string
          tone?: string
          topic: string
          transition_enabled?: boolean
          transition_type?: string
          updated_at?: string
          user_id: string
          voice?: string
          voice_cast?: Json | null
        }
        Update: {
          accent?: string
          aspect_ratio?: string
          caption_color?: string
          caption_font?: string
          caption_size?: string
          caption_style?: string
          created_at?: string
          description?: string | null
          id?: string
          kind?: string
          logo_opacity?: number
          logo_path?: string | null
          logo_position?: string
          motion_enabled?: boolean
          motion_type?: string
          music_ducking?: boolean
          music_enabled?: boolean
          music_mood?: string
          music_path?: string | null
          music_volume?: number
          narration_speed?: number
          quality?: string
          seo?: Json | null
          sfx_enabled?: boolean
          sfx_type?: string
          sfx_volume?: number
          source_url?: string | null
          sources?: Json | null
          style?: string
          target_seconds?: number | null
          thumbnail_path?: string | null
          title?: string
          tone?: string
          topic?: string
          transition_enabled?: boolean
          transition_type?: string
          updated_at?: string
          user_id?: string
          voice?: string
          voice_cast?: Json | null
        }
        Relationships: []
      }
      web_recordings: {
        Row: {
          aspect: string
          attempts: number
          charged: number
          clip_path: string | null
          created_at: string
          error: string | null
          id: string
          locked_by: string | null
          locked_until: string | null
          scene_id: string
          seconds: number
          status: string
          updated_at: string
          url: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          aspect?: string
          attempts?: number
          charged?: number
          clip_path?: string | null
          created_at?: string
          error?: string | null
          id?: string
          locked_by?: string | null
          locked_until?: string | null
          scene_id: string
          seconds?: number
          status?: string
          updated_at?: string
          url: string
          user_id: string
          video_id: string
        }
        Update: {
          aspect?: string
          attempts?: number
          charged?: number
          clip_path?: string | null
          created_at?: string
          error?: string | null
          id?: string
          locked_by?: string | null
          locked_until?: string | null
          scene_id?: string
          seconds?: number
          status?: string
          updated_at?: string
          url?: string
          user_id?: string
          video_id?: string
        }
        Relationships: []
      }
      youtube_connections: {
        Row: {
          access_token: string
          channel_id: string
          channel_thumbnail: string | null
          channel_title: string
          connected_at: string
          expires_at: string
          refresh_token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          channel_id: string
          channel_thumbnail?: string | null
          channel_title?: string
          connected_at?: string
          expires_at: string
          refresh_token: string
          user_id: string
        }
        Update: {
          access_token?: string
          channel_id?: string
          channel_thumbnail?: string | null
          channel_title?: string
          connected_at?: string
          expires_at?: string
          refresh_token?: string
          user_id?: string
        }
        Relationships: []
      }
      youtube_uploads: {
        Row: {
          created_at: string
          error: string | null
          id: string
          privacy: string
          publish_at: string | null
          status: string
          title: string | null
          user_id: string
          video_id: string
          youtube_video_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          privacy: string
          publish_at?: string | null
          status?: string
          title?: string | null
          user_id: string
          video_id: string
          youtube_video_id?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          privacy?: string
          publish_at?: string | null
          status?: string
          title?: string | null
          user_id?: string
          video_id?: string
          youtube_video_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_live_billing: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      activate_live_billing_audited: {
        Args: { _admin: string; _details: Json }
        Returns: number
      }
      active_announcements: {
        Args: Record<PropertyKey, never>
        Returns: {
          allow_dismiss: boolean
          id: string
          link_text: string
          link_url: string
          message: string
          tone: string
          updated_at: string
        }[]
      }
      admin_adjust_credits: {
        Args: { _amount: number; _note: string; _user: string }
        Returns: undefined
      }
      admin_adjust_test_credits: { Args: { _amount: number }; Returns: number }
      admin_announcements: {
        Args: Record<PropertyKey, never>
        Returns: {
          allow_dismiss: boolean
          audience: string
          created_at: string
          ends_at: string | null
          id: string
          is_active: boolean
          link_text: string | null
          link_url: string | null
          message: string
          starts_at: string | null
          tone: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_autopilot_queue: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_community: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_community_moderate: {
        Args: {
          _action: string
          _category?: string
          _description?: string
          _id: string
          _note?: string
        }
        Returns: undefined
      }
      admin_community_report_done: { Args: { _id: string }; Returns: undefined }
      admin_conversion_funnel: {
        Args: { _from: string; _to: string }
        Returns: Json
      }
      admin_coupons: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          code: string
          created_at: string
          credits: number
          expires_at: string
          max_uses: number
          used_count: number
        }[]
      }
      admin_create_coupon: {
        Args: {
          _code: string
          _credits: number
          _expires_at: string
          _max_uses: number
        }
        Returns: undefined
      }
      admin_credit_sources: {
        Args: Record<PropertyKey, never>
        Returns: {
          balance: number
          free_removed: number
          historical_free: number
          promotion_granted: number
          review: string
          subscription_granted: number
          topup_granted: number
          user_id: string
        }[]
      }
      admin_delete_announcement: { Args: { _id: string }; Returns: undefined }
      admin_failed_exports: {
        Args: { _limit?: number }
        Returns: {
          created_at: string
          credits_charged: number
          email: string
          error_message: string
          failed_at: string
          format: string
          id: string
          quality: string
          refunded: boolean
          source: string
          title: string
          user_id: string
          video_id: string
        }[]
      }
      admin_feedback: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_email: string
          category: string
          created_at: string
          email: string
          id: string
          message: string
          status: string
        }[]
      }
      admin_health: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_hidden_list: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          hidden_at: string
          user_id: string
        }[]
      }
      admin_ledger: {
        Args: { _limit?: number }
        Returns: {
          amount: number
          created_at: string
          email: string
          id: string
          livemode: boolean
          reason: string
        }[]
      }
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_retry_autopilot_plan: { Args: { _plan: string }; Returns: boolean }
      admin_save_announcement: {
        Args: {
          _allow_dismiss: boolean
          _audience: string
          _ends_at: string
          _id: string
          _is_active: boolean
          _link_text: string
          _link_url: string
          _message: string
          _starts_at: string
          _tone: string
        }
        Returns: string
      }
      admin_set_announcement_active: {
        Args: { _active: boolean; _id: string }
        Returns: undefined
      }
      admin_set_autopilot_launch: {
        Args: { _enabled: boolean }
        Returns: boolean
      }
      admin_set_coupon_active: {
        Args: { _active: boolean; _code: string }
        Returns: undefined
      }
      admin_set_feedback_status: {
        Args: { _id: string; _status: string }
        Returns: undefined
      }
      admin_set_test_mode: { Args: { _mode: string }; Returns: undefined }
      admin_set_user_hidden: {
        Args: { _hidden: boolean; _user: string }
        Returns: undefined
      }
      admin_usage_costs: { Args: { _days?: number }; Returns: Json }
      admin_user_detail: { Args: { _user: string }; Returns: Json }
      admin_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          balance: number
          confirmed: boolean
          created_at: string
          email: string
          invites: number
          is_admin: boolean
          last_sign_in_at: string
          paid_total: number
          plan: string
          provider: string
          referral_code: string
          referred_by_email: string
          user_id: string
          videos: number
        }[]
      }
      admin_videos: {
        Args: { _limit?: number }
        Returns: {
          aspect_ratio: string
          created_at: string
          email: string
          id: string
          quality: string
          scenes: number
          style: string
          title: string
          voice: string
        }[]
      }
      ai_payment_eligible: {
        Args: {
          _admin: boolean
          _paid_subscription: boolean
          _topup_credits: number
        }
        Returns: boolean
      }
      autopilot_access: { Args: Record<PropertyKey, never>; Returns: Json }
      autopilot_cloud_eligible: { Args: { _user: string }; Returns: boolean }
      can_generate_ai: { Args: { _user: string }; Returns: boolean }
      can_mutate_project: { Args: { _user_id: string }; Returns: boolean }
      cancel_render_job: { Args: { _job: string }; Returns: boolean }
      claim_autopilot_run: {
        Args: { _lease_seconds?: number; _worker: string }
        Returns: {
          attempts: number
          created_at: string
          error: string | null
          id: string
          locked_by: string | null
          locked_until: string | null
          plan_id: string
          render_job_id: string | null
          run_after: string
          status: string
          updated_at: string
          user_id: string
          video_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "autopilot_runs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_monthly_free_credits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      claim_referral: { Args: { _code: string }; Returns: string }
      claim_render_job: {
        Args: { _lease_seconds?: number; _worker: string }
        Returns: {
          attempts: number
          completed_at: string | null
          created_at: string
          credits_charged: number
          credits_refunded: boolean
          error: string | null
          id: string
          idempotency_key: string
          kind: string
          locked_by: string | null
          locked_until: string | null
          max_attempts: number
          output_path: string | null
          plan_id: string | null
          progress: number
          publish: boolean
          publish_at: string | null
          run_after: string
          scene_cursor: number
          size_bytes: number | null
          status: string
          updated_at: string
          user_id: string
          video_id: string
          youtube_bytes_sent: number
          youtube_session_url: string | null
          youtube_video_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "render_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_web_recording: {
        Args: { _lease_seconds: number; _worker: string }
        Returns: {
          aspect: string
          attempts: number
          charged: number
          clip_path: string | null
          created_at: string
          error: string | null
          id: string
          locked_by: string | null
          locked_until: string | null
          scene_id: string
          seconds: number
          status: string
          updated_at: string
          url: string
          user_id: string
          video_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "web_recordings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      community_clean: { Args: { _max: number; _t: string }; Returns: string }
      community_gallery: {
        Args: { _creator?: string; _id?: string }
        Returns: {
          approved_at: string
          category: string
          channel_name: string
          channel_url: string
          creator_avatar: string
          creator_bio: string
          creator_name: string
          creator_slug: string
          description: string
          featured: boolean
          id: string
          is_short: boolean
          title: string
          verified_vydora: boolean
          youtube_video_id: string
        }[]
      }
      community_report: {
        Args: { _details: string; _id: string; _reason: string }
        Returns: undefined
      }
      community_submit: {
        Args: {
          _category: string
          _channel_name: string
          _channel_url: string
          _consent: boolean
          _consent_text: string
          _description: string
          _display_name: string
          _is_short: boolean
          _title: string
          _video: string
          _youtube_id: string
        }
        Returns: string
      }
      community_update_profile: {
        Args: {
          _avatar_url: string
          _bio: string
          _channel_name: string
          _channel_url: string
          _display_name: string
        }
        Returns: undefined
      }
      community_withdraw: { Args: { _id: string }; Returns: boolean }
      community_withdraw_all: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      credit_balance: { Args: { _user: string }; Returns: number }
      effective_account: { Args: { _user: string }; Returns: Json }
      fail_render_job: {
        Args: { _error: string; _job: string; _retry: boolean; _worker: string }
        Returns: string
      }
      free_credit_removal_amount: {
        Args: {
          _balance: number
          _free: number
          _mixed: boolean
          _protected: boolean
        }
        Returns: number
      }
      grant_monthly_free_credits_all: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_active_subscription: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      heartbeat_autopilot_run: {
        Args: { _lease_seconds?: number; _run: string; _worker: string }
        Returns: boolean
      }
      heartbeat_render_job: {
        Args: { _job: string; _lease_seconds?: number; _worker: string }
        Returns: boolean
      }
      live_activation_ready: { Args: Record<PropertyKey, never>; Returns: Json }
      narration_total_char_limit: { Args: { _video: string }; Returns: number }
      new_referral_code: { Args: Record<PropertyKey, never>; Returns: string }
      purge_conversion_behaviour: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      record_conversion_action: {
        Args: {
          _amount?: number
          _event: string
          _first?: Json
          _latest?: Json
          _product?: string
          _session: string
        }
        Returns: undefined
      }
      redeem_coupon: { Args: { _code: string }; Returns: string }
      refund_credits: {
        Args: { _amount: number; _reason: string; _user: string }
        Returns: undefined
      }
      reserve_ai_credits: {
        Args: {
          _amount: number
          _reason: string
          _request_key: string
          _user: string
        }
        Returns: string
      }
      retry_autopilot_plan: { Args: { _plan: string }; Returns: boolean }
      spend_credits: {
        Args: { _amount: number; _reason: string; _user: string }
        Returns: string
      }
      stripe_livemode: { Args: Record<PropertyKey, never>; Returns: boolean }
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
