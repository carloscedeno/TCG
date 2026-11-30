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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      accessories: {
        Row: {
          additional_images: string[] | null
          category: string
          category_code: string | null
          cost: number | null
          created_at: string | null
          description: string | null
          discount_percentage: number | null
          discount_until: string | null
          game_id: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          language: string | null
          name: string
          price: number
          release_date: string | null
          stock: number
          suggested_price: number | null
          unit_type: string | null
          updated_at: string | null
        }
        Insert: {
          additional_images?: string[] | null
          category: string
          category_code?: string | null
          cost?: number | null
          created_at?: string | null
          description?: string | null
          discount_percentage?: number | null
          discount_until?: string | null
          game_id?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          language?: string | null
          name: string
          price: number
          release_date?: string | null
          stock?: number
          suggested_price?: number | null
          unit_type?: string | null
          updated_at?: string | null
        }
        Update: {
          additional_images?: string[] | null
          category?: string
          category_code?: string | null
          cost?: number | null
          created_at?: string | null
          description?: string | null
          discount_percentage?: number | null
          discount_until?: string | null
          game_id?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          language?: string | null
          name?: string
          price?: number
          release_date?: string | null
          stock?: number
          suggested_price?: number | null
          unit_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accessories_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "accessory_categories"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "accessories_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_id"]
          },
        ]
      }
      accessories_history: {
        Row: {
          accessory_id: string | null
          change_type: string
          changed_at: string | null
          changed_by: string | null
          history_id: string
          new_data: Json | null
          old_data: Json | null
        }
        Insert: {
          accessory_id?: string | null
          change_type: string
          changed_at?: string | null
          changed_by?: string | null
          history_id?: string
          new_data?: Json | null
          old_data?: Json | null
        }
        Update: {
          accessory_id?: string | null
          change_type?: string
          changed_at?: string | null
          changed_by?: string | null
          history_id?: string
          new_data?: Json | null
          old_data?: Json | null
        }
        Relationships: []
      }
      accessory_categories: {
        Row: {
          code: string
          icon: string | null
          is_active: boolean
          name: string
          parent_code: string | null
          sort_order: number
        }
        Insert: {
          code: string
          icon?: string | null
          is_active?: boolean
          name: string
          parent_code?: string | null
          sort_order?: number
        }
        Update: {
          code?: string
          icon?: string | null
          is_active?: boolean
          name?: string
          parent_code?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "accessory_categories_parent_code_fkey"
            columns: ["parent_code"]
            isOneToOne: false
            referencedRelation: "accessory_categories"
            referencedColumns: ["code"]
          },
        ]
      }
      card_printings: {
        Row: {
          all_parts: Json | null
          api_source_id: string | null
          artist: string | null
          avg_market_price_foil_usd: number | null
          avg_market_price_usd: number | null
          border_color: string | null
          card_faces: Json | null
          card_id: string | null
          collector_number: string | null
          created_at: string | null
          finishes: string[] | null
          flavor_text: string | null
          foil_price: number | null
          frame_effects: string[] | null
          full_art: boolean | null
          image_url: string | null
          image_url_large: string | null
          image_url_normal: string | null
          image_url_small: string | null
          is_alt_art: boolean | null
          is_borderless: boolean | null
          is_etched: boolean | null
          is_first_edition: boolean | null
          is_foil: boolean | null
          is_full_art: boolean | null
          is_non_foil: boolean | null
          is_nonfoil: boolean | null
          is_promo: boolean | null
          is_reprint: boolean | null
          is_showcase: boolean | null
          lang: string | null
          non_foil_price: number | null
          oversized: boolean | null
          prices: Json | null
          printing_id: string
          promo_type: string | null
          promo_types: string[] | null
          rarity: string | null
          related_uris: Json | null
          released_at: string | null
          scryfall_id: string | null
          set_code: string | null
          set_id: number | null
          tcg_specific_printing_attributes: Json | null
          textless: boolean | null
          updated_at: string | null
          variation: boolean | null
        }
        Insert: {
          all_parts?: Json | null
          api_source_id?: string | null
          artist?: string | null
          avg_market_price_foil_usd?: number | null
          avg_market_price_usd?: number | null
          border_color?: string | null
          card_faces?: Json | null
          card_id?: string | null
          collector_number?: string | null
          created_at?: string | null
          finishes?: string[] | null
          flavor_text?: string | null
          foil_price?: number | null
          frame_effects?: string[] | null
          full_art?: boolean | null
          image_url?: string | null
          image_url_large?: string | null
          image_url_normal?: string | null
          image_url_small?: string | null
          is_alt_art?: boolean | null
          is_borderless?: boolean | null
          is_etched?: boolean | null
          is_first_edition?: boolean | null
          is_foil?: boolean | null
          is_full_art?: boolean | null
          is_non_foil?: boolean | null
          is_nonfoil?: boolean | null
          is_promo?: boolean | null
          is_reprint?: boolean | null
          is_showcase?: boolean | null
          lang?: string | null
          non_foil_price?: number | null
          oversized?: boolean | null
          prices?: Json | null
          printing_id: string
          promo_type?: string | null
          promo_types?: string[] | null
          rarity?: string | null
          related_uris?: Json | null
          released_at?: string | null
          scryfall_id?: string | null
          set_code?: string | null
          set_id?: number | null
          tcg_specific_printing_attributes?: Json | null
          textless?: boolean | null
          updated_at?: string | null
          variation?: boolean | null
        }
        Update: {
          all_parts?: Json | null
          api_source_id?: string | null
          artist?: string | null
          avg_market_price_foil_usd?: number | null
          avg_market_price_usd?: number | null
          border_color?: string | null
          card_faces?: Json | null
          card_id?: string | null
          collector_number?: string | null
          created_at?: string | null
          finishes?: string[] | null
          flavor_text?: string | null
          foil_price?: number | null
          frame_effects?: string[] | null
          full_art?: boolean | null
          image_url?: string | null
          image_url_large?: string | null
          image_url_normal?: string | null
          image_url_small?: string | null
          is_alt_art?: boolean | null
          is_borderless?: boolean | null
          is_etched?: boolean | null
          is_first_edition?: boolean | null
          is_foil?: boolean | null
          is_full_art?: boolean | null
          is_non_foil?: boolean | null
          is_nonfoil?: boolean | null
          is_promo?: boolean | null
          is_reprint?: boolean | null
          is_showcase?: boolean | null
          lang?: string | null
          non_foil_price?: number | null
          oversized?: boolean | null
          prices?: Json | null
          printing_id?: string
          promo_type?: string | null
          promo_types?: string[] | null
          rarity?: string | null
          related_uris?: Json | null
          released_at?: string | null
          scryfall_id?: string | null
          set_code?: string | null
          set_id?: number | null
          tcg_specific_printing_attributes?: Json | null
          textless?: boolean | null
          updated_at?: string | null
          variation?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "card_printings_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["card_id"]
          },
          {
            foreignKeyName: "card_printings_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "mv_unique_cards"
            referencedColumns: ["card_id"]
          },
          {
            foreignKeyName: "card_printings_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "sets"
            referencedColumns: ["set_id"]
          },
        ]
      }
      cards: {
        Row: {
          api_source_id: string | null
          artist: string | null
          attribute: string | null
          avg_market_price_usd: number | null
          base_rarity: string | null
          card_id: string
          card_name: string | null
          cmc: number | null
          color: string | null
          color_identity: string[] | null
          colors: string[] | null
          created_at: string | null
          defense: string | null
          edhrec_rank: number | null
          game_id: number | null
          hp: string | null
          layout: string | null
          legalities: Json | null
          level: string | null
          loyalty: string | null
          mana_cost: string | null
          oracle_text: string | null
          power: string | null
          rarity: string | null
          tcg_specific_attributes: Json | null
          toughness: string | null
          type_line: string | null
          updated_at: string | null
        }
        Insert: {
          api_source_id?: string | null
          artist?: string | null
          attribute?: string | null
          avg_market_price_usd?: number | null
          base_rarity?: string | null
          card_id: string
          card_name?: string | null
          cmc?: number | null
          color?: string | null
          color_identity?: string[] | null
          colors?: string[] | null
          created_at?: string | null
          defense?: string | null
          edhrec_rank?: number | null
          game_id?: number | null
          hp?: string | null
          layout?: string | null
          legalities?: Json | null
          level?: string | null
          loyalty?: string | null
          mana_cost?: string | null
          oracle_text?: string | null
          power?: string | null
          rarity?: string | null
          tcg_specific_attributes?: Json | null
          toughness?: string | null
          type_line?: string | null
          updated_at?: string | null
        }
        Update: {
          api_source_id?: string | null
          artist?: string | null
          attribute?: string | null
          avg_market_price_usd?: number | null
          base_rarity?: string | null
          card_id?: string
          card_name?: string | null
          cmc?: number | null
          color?: string | null
          color_identity?: string[] | null
          colors?: string[] | null
          created_at?: string | null
          defense?: string | null
          edhrec_rank?: number | null
          game_id?: number | null
          hp?: string | null
          layout?: string | null
          legalities?: Json | null
          level?: string | null
          loyalty?: string | null
          mana_cost?: string | null
          oracle_text?: string | null
          power?: string | null
          rarity?: string | null
          tcg_specific_attributes?: Json | null
          toughness?: string | null
          type_line?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cards_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_id"]
          },
        ]
      }
      cart_items: {
        Row: {
          accessory_id: string | null
          cart_id: string
          created_at: string | null
          id: string
          product_id: string | null
          quantity: number
          updated_at: string | null
        }
        Insert: {
          accessory_id?: string | null
          cart_id: string
          created_at?: string | null
          id?: string
          product_id?: string | null
          quantity?: number
          updated_at?: string | null
        }
        Update: {
          accessory_id?: string | null
          cart_id?: string
          created_at?: string | null
          id?: string
          product_id?: string | null
          quantity?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_accessory_id_fkey"
            columns: ["accessory_id"]
            isOneToOne: false
            referencedRelation: "accessories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_with_prices"
            referencedColumns: ["id"]
          },
        ]
      }
      carts: {
        Row: {
          id: string
          is_active: boolean | null
          is_pos: boolean | null
          name: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          is_active?: boolean | null
          is_pos?: boolean | null
          name?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          is_active?: boolean | null
          is_pos?: boolean | null
          name?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      conditions: {
        Row: {
          condition_code: string | null
          condition_id: number
          condition_name: string | null
          created_at: string | null
          description: string | null
          sort_order: number | null
        }
        Insert: {
          condition_code?: string | null
          condition_id: number
          condition_name?: string | null
          created_at?: string | null
          description?: string | null
          sort_order?: number | null
        }
        Update: {
          condition_code?: string | null
          condition_id?: number
          condition_name?: string | null
          created_at?: string | null
          description?: string | null
          sort_order?: number | null
        }
        Relationships: []
      }
      credit_history: {
        Row: {
          admin_id: string | null
          amount: number
          created_at: string | null
          id: string
          reason: string
          user_id: string
        }
        Insert: {
          admin_id?: string | null
          amount: number
          created_at?: string | null
          id?: string
          reason: string
          user_id: string
        }
        Update: {
          admin_id?: string | null
          amount?: number
          created_at?: string | null
          id?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_history_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          created_at: string
          email: string
          event_id: string
          full_name: string
          id: string
          phone: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          event_id: string
          full_name: string
          id?: string
          phone: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          full_name?: string
          id?: string
          phone?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string | null
          description: string | null
          entry_fee: string | null
          event_date: string
          format: string | null
          game_code: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          registered: number | null
          updated_at: string | null
        }
        Insert: {
          capacity?: number | null
          created_at?: string | null
          description?: string | null
          entry_fee?: string | null
          event_date: string
          format?: string | null
          game_code?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          registered?: number | null
          updated_at?: string | null
        }
        Update: {
          capacity?: number | null
          created_at?: string | null
          description?: string | null
          entry_fee?: string | null
          event_date?: string
          format?: string | null
          game_code?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          registered?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      games: {
        Row: {
          created_at: string | null
          description: string | null
          game_code: string | null
          game_id: number
          game_name: string | null
          is_active: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          game_code?: string | null
          game_id?: number
          game_name?: string | null
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          game_code?: string | null
          game_id?: number
          game_name?: string | null
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      hero_banners: {
        Row: {
          category: string | null
          created_at: string | null
          display_order: number | null
          game_code: string | null
          id: string
          image_url: string
          is_active: boolean | null
          link_url: string | null
          subtitle: string | null
          target_device: string
          title: string | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          display_order?: number | null
          game_code?: string | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          target_device?: string
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          display_order?: number | null
          game_code?: string | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          target_device?: string
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hero_banners_game_code_fkey"
            columns: ["game_code"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_code"]
          },
        ]
      }
      inventory_logs: {
        Row: {
          action_type: string
          condition: string
          created_at: string
          finish: string
          id: string
          printing_id: string | null
          quantity: number
          reason: string | null
          user_id: string | null
        }
        Insert: {
          action_type: string
          condition: string
          created_at?: string
          finish: string
          id?: string
          printing_id?: string | null
          quantity: number
          reason?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          condition?: string
          created_at?: string
          finish?: string
          id?: string
          printing_id?: string | null
          quantity?: number
          reason?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_logs_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "card_printings"
            referencedColumns: ["printing_id"]
          },
          {
            foreignKeyName: "inventory_logs_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "mv_unique_cards"
            referencedColumns: ["printing_id"]
          },
        ]
      }
      order_items: {
        Row: {
          accessory_id: string | null
          finish: string | null
          id: string
          is_on_demand: boolean | null
          order_id: string | null
          price_at_purchase: number
          printing_id: string | null
          product_id: string | null
          product_name: string | null
          quantity: number
          set_code: string | null
        }
        Insert: {
          accessory_id?: string | null
          finish?: string | null
          id?: string
          is_on_demand?: boolean | null
          order_id?: string | null
          price_at_purchase: number
          printing_id?: string | null
          product_id?: string | null
          product_name?: string | null
          quantity?: number
          set_code?: string | null
        }
        Update: {
          accessory_id?: string | null
          finish?: string | null
          id?: string
          is_on_demand?: boolean | null
          order_id?: string | null
          price_at_purchase?: number
          printing_id?: string | null
          product_id?: string | null
          product_name?: string | null
          quantity?: number
          set_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_accessory_id_fkey"
            columns: ["accessory_id"]
            isOneToOne: false
            referencedRelation: "accessories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_with_prices"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string | null
          guest_info: Json | null
          id: string
          shipping_address: Json | null
          status: string | null
          total_amount: number
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          guest_info?: Json | null
          id?: string
          shipping_address?: Json | null
          status?: string | null
          total_amount?: number
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          guest_info?: Json | null
          id?: string
          shipping_address?: Json | null
          status?: string | null
          total_amount?: number
          user_id?: string | null
        }
        Relationships: []
      }
      player_ranking_history: {
        Row: {
          created_at: string | null
          id: string
          new_conquest: number | null
          new_kills: number | null
          new_points: number | null
          new_rank_name: string | null
          new_takedown: number | null
          player_ranking_id: string
          previous_conquest: number | null
          previous_kills: number | null
          previous_points: number | null
          previous_rank_name: string | null
          previous_takedown: number | null
          reason: string | null
          season_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          new_conquest?: number | null
          new_kills?: number | null
          new_points?: number | null
          new_rank_name?: string | null
          new_takedown?: number | null
          player_ranking_id: string
          previous_conquest?: number | null
          previous_kills?: number | null
          previous_points?: number | null
          previous_rank_name?: string | null
          previous_takedown?: number | null
          reason?: string | null
          season_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          new_conquest?: number | null
          new_kills?: number | null
          new_points?: number | null
          new_rank_name?: string | null
          new_takedown?: number | null
          player_ranking_id?: string
          previous_conquest?: number | null
          previous_kills?: number | null
          previous_points?: number | null
          previous_rank_name?: string | null
          previous_takedown?: number | null
          reason?: string | null
          season_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "player_ranking_history_player_ranking_id_fkey"
            columns: ["player_ranking_id"]
            isOneToOne: false
            referencedRelation: "player_rankings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_ranking_history_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "ranking_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      player_rankings: {
        Row: {
          category_id: string | null
          confirmed_kills: number | null
          conquest_points: number | null
          created_at: string | null
          faction: string | null
          id: string
          name: string
          player_photo_url: string | null
          points: number | null
          season_id: string
          takedown_points: number | null
          tier_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          category_id?: string | null
          confirmed_kills?: number | null
          conquest_points?: number | null
          created_at?: string | null
          faction?: string | null
          id?: string
          name: string
          player_photo_url?: string | null
          points?: number | null
          season_id: string
          takedown_points?: number | null
          tier_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          category_id?: string | null
          confirmed_kills?: number | null
          conquest_points?: number | null
          created_at?: string | null
          faction?: string | null
          id?: string
          name?: string
          player_photo_url?: string | null
          points?: number | null
          season_id?: string
          takedown_points?: number | null
          tier_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "player_rankings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "ranking_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_rankings_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "ranking_seasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_rankings_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "ranking_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      presale_banners: {
        Row: {
          created_at: string | null
          display_order: number | null
          id: string
          image_url: string
          is_active: boolean | null
          link_url: string | null
          subtitle: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link_url?: string | null
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      price_history: {
        Row: {
          condition_id: number | null
          id: number
          is_foil: boolean | null
          price_type: string | null
          price_usd: number | null
          printing_id: string | null
          source_id: number | null
          timestamp: string | null
        }
        Insert: {
          condition_id?: number | null
          id?: number
          is_foil?: boolean | null
          price_type?: string | null
          price_usd?: number | null
          printing_id?: string | null
          source_id?: number | null
          timestamp?: string | null
        }
        Update: {
          condition_id?: number | null
          id?: number
          is_foil?: boolean | null
          price_type?: string | null
          price_usd?: number | null
          printing_id?: string | null
          source_id?: number | null
          timestamp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "price_history_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "card_printings"
            referencedColumns: ["printing_id"]
          },
          {
            foreignKeyName: "price_history_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "mv_unique_cards"
            referencedColumns: ["printing_id"]
          },
        ]
      }
      product_offers_history: {
        Row: {
          created_at: string | null
          created_by: string | null
          discount_percentage: number
          end_date: string
          id: string
          is_active: boolean | null
          product_id: string | null
          start_date: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          discount_percentage: number
          end_date: string
          id?: string
          is_active?: boolean | null
          product_id?: string | null
          start_date?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          discount_percentage?: number
          end_date?: string
          id?: string
          is_active?: boolean | null
          product_id?: string | null
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_offers_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_offers_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_with_prices"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          colors: string[] | null
          condition: string | null
          created_at: string | null
          discount_end_date: string | null
          discount_percentage: number | null
          finish: string | null
          game: string | null
          id: string
          image_url: string | null
          name: string | null
          price: number | null
          price_usd: number | null
          printing_id: string | null
          rarity: string | null
          release_date: string | null
          set_code: string | null
          set_name: string | null
          stock: number | null
          type_line: string | null
          updated_at: string | null
        }
        Insert: {
          colors?: string[] | null
          condition?: string | null
          created_at?: string | null
          discount_end_date?: string | null
          discount_percentage?: number | null
          finish?: string | null
          game?: string | null
          id?: string
          image_url?: string | null
          name?: string | null
          price?: number | null
          price_usd?: number | null
          printing_id?: string | null
          rarity?: string | null
          release_date?: string | null
          set_code?: string | null
          set_name?: string | null
          stock?: number | null
          type_line?: string | null
          updated_at?: string | null
        }
        Update: {
          colors?: string[] | null
          condition?: string | null
          created_at?: string | null
          discount_end_date?: string | null
          discount_percentage?: number | null
          finish?: string | null
          game?: string | null
          id?: string
          image_url?: string | null
          name?: string | null
          price?: number | null
          price_usd?: number | null
          printing_id?: string | null
          rarity?: string | null
          release_date?: string | null
          set_code?: string | null
          set_name?: string | null
          stock?: number | null
          type_line?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "card_printings"
            referencedColumns: ["printing_id"]
          },
          {
            foreignKeyName: "products_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "mv_unique_cards"
            referencedColumns: ["printing_id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          bandai_id: string | null
          cedula: string | null
          created_at: string | null
          first_name: string | null
          geek_credits: number | null
          id: string
          last_name: string | null
          phone: string | null
          pokemon_id: string | null
          role: string | null
          updated_at: string | null
          username: string | null
          wizards_email: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          bandai_id?: string | null
          cedula?: string | null
          created_at?: string | null
          first_name?: string | null
          geek_credits?: number | null
          id: string
          last_name?: string | null
          phone?: string | null
          pokemon_id?: string | null
          role?: string | null
          updated_at?: string | null
          username?: string | null
          wizards_email?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          bandai_id?: string | null
          cedula?: string | null
          created_at?: string | null
          first_name?: string | null
          geek_credits?: number | null
          id?: string
          last_name?: string | null
          phone?: string | null
          pokemon_id?: string | null
          role?: string | null
          updated_at?: string | null
          username?: string | null
          wizards_email?: string | null
        }
        Relationships: []
      }
      ranking_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          name: string
          parent_id: string | null
          season_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          parent_id?: string | null
          season_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          parent_id?: string | null
          season_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ranking_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "ranking_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranking_categories_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "ranking_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      ranking_seasons: {
        Row: {
          created_at: string | null
          description: string | null
          game_context: string
          id: string
          image_url: string | null
          is_active: boolean | null
          subtitle: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          game_context: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          subtitle?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          game_context?: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          subtitle?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ranking_tiers: {
        Row: {
          category_id: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          name: string
          order_index: number | null
          season_id: string
          updated_at: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          order_index?: number | null
          season_id: string
          updated_at?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          order_index?: number | null
          season_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ranking_tiers_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "ranking_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranking_tiers_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "ranking_seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      sets: {
        Row: {
          created_at: string | null
          game_id: number | null
          is_digital: boolean | null
          is_promo: boolean | null
          printed_total: number | null
          release_date: string | null
          set_code: string | null
          set_id: number
          set_name: string | null
          total_cards: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          game_id?: number | null
          is_digital?: boolean | null
          is_promo?: boolean | null
          printed_total?: number | null
          release_date?: string | null
          set_code?: string | null
          set_id?: number
          set_name?: string | null
          total_cards?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          game_id?: number | null
          is_digital?: boolean | null
          is_promo?: boolean | null
          printed_total?: number | null
          release_date?: string | null
          set_code?: string | null
          set_id?: number
          set_name?: string | null
          total_cards?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sets_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_id"]
          },
        ]
      }
      sources: {
        Row: {
          api_endpoint: string | null
          api_key_required: boolean | null
          created_at: string | null
          is_active: boolean | null
          logo_url: string | null
          rate_limit_per_minute: number | null
          source_code: string | null
          source_id: number
          source_name: string | null
          updated_at: string | null
          website_url: string | null
        }
        Insert: {
          api_endpoint?: string | null
          api_key_required?: boolean | null
          created_at?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          rate_limit_per_minute?: number | null
          source_code?: string | null
          source_id: number
          source_name?: string | null
          updated_at?: string | null
          website_url?: string | null
        }
        Update: {
          api_endpoint?: string | null
          api_key_required?: boolean | null
          created_at?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          rate_limit_per_minute?: number | null
          source_code?: string | null
          source_id?: number
          source_name?: string | null
          updated_at?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      system_config: {
        Row: {
          description: string | null
          key: string
          updated_at: string | null
          value: string
        }
        Insert: {
          description?: string | null
          key: string
          updated_at?: string | null
          value: string
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      user_addresses: {
        Row: {
          address_line1: string
          address_line2: string | null
          city: string
          country: string
          created_at: string
          full_name: string
          id: string
          is_billing: boolean
          is_default: boolean
          name: string
          phone: string
          state: string
          updated_at: string
          user_id: string
          zip_code: string | null
        }
        Insert: {
          address_line1: string
          address_line2?: string | null
          city?: string
          country?: string
          created_at?: string
          full_name: string
          id?: string
          is_billing?: boolean
          is_default?: boolean
          name: string
          phone: string
          state?: string
          updated_at?: string
          user_id: string
          zip_code?: string | null
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          city?: string
          country?: string
          created_at?: string
          full_name?: string
          id?: string
          is_billing?: boolean
          is_default?: boolean
          name?: string
          phone?: string
          state?: string
          updated_at?: string
          user_id?: string
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      mv_unique_cards: {
        Row: {
          avg_market_price_foil_usd: number | null
          avg_market_price_usd: number | null
          card_id: string | null
          card_name: string | null
          cmc: number | null
          colors: string[] | null
          game_id: number | null
          image_url: string | null
          lang: string | null
          printing_id: string | null
          rarity: string | null
          release_date: string | null
          set_code: string | null
          set_name: string | null
          store_price: number | null
          type_line: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cards_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["game_id"]
          },
        ]
      }
      products_with_prices: {
        Row: {
          condition: string | null
          created_at: string | null
          effective_price: number | null
          game: string | null
          id: string | null
          image_url: string | null
          name: string | null
          printing_id: string | null
          set_code: string | null
          stock: number | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "card_printings"
            referencedColumns: ["printing_id"]
          },
          {
            foreignKeyName: "products_printing_id_fkey"
            columns: ["printing_id"]
            isOneToOne: false
            referencedRelation: "mv_unique_cards"
            referencedColumns: ["printing_id"]
          },
        ]
      }
    }
    Functions: {
      add_accessory_to_cart_v1: {
        Args: {
          p_accessory_id: string
          p_cart_id?: string
          p_quantity?: number
        }
        Returns: string
      }
      add_to_cart_v2: {
        Args: {
          p_finish?: string
          p_identifier: string
          p_quantity: number
          p_user_id?: string
        }
        Returns: Json
      }
      admin_adjust_credits: {
        Args: { p_amount: number; p_reason: string; target_user_id: string }
        Returns: undefined
      }
      bulk_egress_inventory: {
        Args: { p_items: Json; p_reason: string; p_user_id?: string }
        Returns: Json
      }
      bulk_import_inventory: {
        Args: { p_items: Json; p_user_id?: string }
        Returns: Json
      }
      clear_active_cart: { Args: never; Returns: undefined }
      create_named_cart: {
        Args: { p_is_pos?: boolean; p_name: string }
        Returns: string
      }
      create_order_atomic: {
        Args: {
          p_cart_id?: string
          p_guest_info?: Json
          p_items: Json
          p_shipping_address: Json
          p_total_amount: number
          p_user_id: string
        }
        Returns: Json
      }
      get_accessories_filtered: {
        Args: {
          p_category?: string
          p_category_code?: string
          p_game_code?: string
          p_game_id?: number
          p_limit?: number
          p_offset?: number
          p_only_discount?: boolean
          p_only_presale?: boolean
          p_parent_code?: string
          p_price_max?: number
          p_price_min?: number
          p_search_query?: string
          p_sort?: string
        }
        Returns: {
          additional_images: string[]
          category: string
          category_code: string
          category_icon: string
          category_name: string
          cost: number
          created_at: string
          description: string
          discount_percentage: number
          discount_until: string
          game_id: number
          id: string
          image_url: string
          is_active: boolean
          language: string
          name: string
          price: number
          stock: number
          suggested_price: number
          total_count: number
          unit_type: string
        }[]
      }
      get_accessory_categories: {
        Args: { p_parent_code?: string }
        Returns: {
          code: string
          icon: string
          name: string
          parent_code: string
          sort_order: number
        }[]
      }
      get_inventory_for_export: {
        Args: never
        Returns: {
          out_collector: string
          out_condition: string
          out_finish: string
          out_name: string
          out_qty: number
          out_set_code: string
        }[]
      }
      get_inventory_list: {
        Args: {
          p_condition?: string
          p_game?: string
          p_only_new?: boolean
          p_page: number
          p_page_size: number
          p_search?: string
          p_set_code?: string
          p_sort_by?: string
          p_sort_order?: string
        }
        Returns: {
          condition: string
          discount_end_date: string
          discount_percentage: number
          finish: string
          game: string
          image_url: string
          name: string
          price: number
          printing_id: string
          product_id: string
          rarity: string
          set_code: string
          stock: number
          total_count: number
          updated_at: string
        }[]
      }
      get_latest_ck_price: {
        Args: { p_is_foil?: boolean; p_printing_id: string }
        Returns: number
      }
      get_military_rank_name: {
        Args: { faction: string; kills: number }
        Returns: string
      }
      get_or_create_active_cart: { Args: never; Returns: string }
      get_products_filtered: {
        Args: {
          color_filter?: string[]
          game_filter?: string
          limit_count?: number
          offset_count?: number
          p_only_discount?: boolean
          p_only_new?: boolean
          p_only_presale?: boolean
          price_max?: number
          price_min?: number
          rarity_filter?: string[]
          search_query?: string
          set_filter?: string[]
          sort_by?: string
          type_filter?: string[]
          year_from?: number
          year_to?: number
        }
        Returns: {
          discount_end_date: string
          discount_percentage: number
          finish: string
          game: string
          id: string
          image_url: string
          name: string
          original_price: number
          price: number
          printing_id: string
          rarity: string
          set_code: string
          set_name: string
          stock: number
          updated_at: string
        }[]
      }
      get_products_stock_by_printing_ids: {
        Args: { p_printing_ids: string[] }
        Returns: {
          discount_end_date: string
          discount_percentage: number
          finish: string
          id: string
          original_price: number
          price: number
          printing_id: string
          stock: number
        }[]
      }
      get_unique_cards_optimized: {
        Args: {
          color_codes?: string[]
          game_ids?: number[]
          limit_count?: number
          offset_count?: number
          rarity_filter?: string[]
          search_query?: string
          set_names?: string[]
          sort_by?: string
          type_filter?: string[]
          year_from?: number
          year_to?: number
        }
        Returns: {
          avg_market_price_foil_usd: number
          avg_market_price_usd: number
          card_id: string
          card_name: string
          cmc: number
          colors: string[]
          game_id: number
          image_url: string
          printing_id: string
          rarity: string
          release_date: string
          set_code: string
          set_name: string
          store_price: number
          type_line: string
        }[]
      }
      get_user_cart: {
        Args: { p_user_id: string }
        Returns: {
          cart_id: string
          cart_name: string
          is_pos: boolean
          items: Json
        }[]
      }
      is_admin: { Args: never; Returns: boolean }
      list_user_carts: {
        Args: { p_is_pos?: boolean }
        Returns: {
          id: string
          is_active: boolean
          is_pos: boolean
          item_count: number
          name: string
          updated_at: string
        }[]
      }
      make_admin_by_email: { Args: { p_email: string }; Returns: undefined }
      manage_product_offer: {
        Args: {
          p_discount_percentage: number
          p_end_date: string
          p_product_id: string
        }
        Returns: undefined
      }
      preview_bulk_egress: { Args: { p_items: Json }; Returns: Json }
      remove_from_cart: { Args: { p_cart_item_id: string }; Returns: Json }
      run_migration_sql: { Args: { sql_query: string }; Returns: undefined }
      search_card_names: {
        Args: { limit_count?: number; query_text: string }
        Returns: {
          card_name: string
        }[]
      }
      search_cards_with_prices: {
        Args: {
          game_code_filter?: string
          limit_count?: number
          search_query: string
        }
        Returns: {
          avg_price_usd: number
          card_id: string
          card_name: string
          collector_number: string
          game_name: string
          high_price_usd: number
          image_url: string
          low_price_usd: number
          price_count: number
          rarity: string
          set_name: string
        }[]
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      switch_active_cart: { Args: { p_cart_id: string }; Returns: undefined }
      update_cart_item_quantity: {
        Args: { p_cart_item_id: string; p_new_quantity: number }
        Returns: Json
      }
      update_order_status: {
        Args: { p_new_status: string; p_order_id: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
