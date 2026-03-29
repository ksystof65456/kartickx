import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import type { Flashcard, Deck, ReviewLog, ImageSide } from "@/lib/flashcards";

function dbToCard(row: any): Flashcard {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    imageUrl: row.image_url ?? undefined,
    imageSide: (row.image_side as ImageSide) ?? "front",
    deckId: row.deck_id ?? undefined,
    nextReview: new Date(row.next_review).getTime(),
    interval: row.interval_days,
    ease: row.ease,
    createdAt: new Date(row.created_at).getTime(),
  };
}

function dbToDeck(row: any): Deck {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    createdAt: new Date(row.created_at).getTime(),
    isPublic: row.is_public ?? false,
  };
}

function dbToLog(row: any): ReviewLog {
  return {
    cardId: row.card_id,
    difficulty: row.difficulty as "easy" | "medium" | "hard",
    timestamp: new Date(row.created_at).getTime(),
  };
}

export function useSupabaseData() {
  const { user } = useAuth();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [publicDecks, setPublicDecks] = useState<Deck[]>([]);
  const [reviewLog, setReviewLog] = useState<ReviewLog[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [cardsRes, decksRes, logsRes, publicDecksRes] = await Promise.all([
      supabase.from("cards").select("*").order("created_at", { ascending: true }),
      supabase.from("decks").select("*").eq("user_id", user.id).order("created_at", { ascending: true }),
      supabase.from("review_logs").select("*").order("created_at", { ascending: false }).limit(5000),
      supabase.from("decks").select("*").eq("is_public", true).order("created_at", { ascending: false }),
    ]);
    setCards((cardsRes.data ?? []).map(dbToCard));
    setDecks((decksRes.data ?? []).map(dbToDeck));
    setPublicDecks((publicDecksRes.data ?? []).map(dbToDeck));
    setReviewLog((logsRes.data ?? []).map(dbToLog));
    setLoading(false);
  }, [user]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const addCard = async (question: string, answer: string, imageUrl?: string, imageSide?: ImageSide, deckId?: string) => {
    if (!user) return;
    const { data, error } = await supabase.from("cards").insert({
      user_id: user.id,
      question,
      answer,
      image_url: imageUrl ?? null,
      image_side: imageSide ?? "front",
      deck_id: deckId ?? null,
    }).select().single();
    if (data && !error) setCards(prev => [...prev, dbToCard(data)]);
  };

  const updateCard = async (id: string, updates: { question?: string; answer?: string; imageUrl?: string; imageSide?: ImageSide; deckId?: string }) => {
    const dbUpdates: any = {};
    if (updates.question !== undefined) dbUpdates.question = updates.question;
    if (updates.answer !== undefined) dbUpdates.answer = updates.answer;
    if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl || null;
    if (updates.imageSide !== undefined) dbUpdates.image_side = updates.imageSide;
    if (updates.deckId !== undefined) dbUpdates.deck_id = updates.deckId || null;
    
    const { data, error } = await supabase.from("cards").update(dbUpdates).eq("id", id).select().single();
    if (data && !error) setCards(prev => prev.map(c => c.id === id ? dbToCard(data) : c));
  };

  const reviewCardDb = async (card: Flashcard, difficulty: "easy" | "medium" | "hard") => {
    if (!user) return;
    const { reviewCard } = await import("@/lib/flashcards");
    const updated = reviewCard(card, difficulty);

    await Promise.all([
      supabase.from("cards").update({
        interval_days: updated.interval,
        ease: updated.ease,
        next_review: new Date(updated.nextReview).toISOString(),
      }).eq("id", card.id),
      supabase.from("review_logs").insert({
        user_id: user.id,
        card_id: card.id,
        difficulty,
      }),
    ]);

    setCards(prev => prev.map(c => c.id === card.id ? updated : c));
    setReviewLog(prev => [{ cardId: card.id, difficulty, timestamp: Date.now() }, ...prev]);
  };

  const deleteCard = async (id: string) => {
    await supabase.from("cards").delete().eq("id", id);
    setCards(prev => prev.filter(c => c.id !== id));
  };

  const addDeck = async (name: string, color: string) => {
    if (!user) return;
    const { data, error } = await supabase.from("decks").insert({
      user_id: user.id,
      name,
      color,
    }).select().single();
    if (data && !error) setDecks(prev => [...prev, dbToDeck(data)]);
  };

  const deleteDeck = async (id: string) => {
    // Delete cards in this deck first
    await supabase.from("cards").delete().eq("deck_id", id);
    // Then delete the deck
    await supabase.from("decks").delete().eq("id", id);
    setDecks(prev => prev.filter(d => d.id !== id));
    setCards(prev => prev.filter(c => c.deckId !== id));
  };

  const updateDeck = async (id: string, updates: { name?: string; color?: string; isPublic?: boolean }) => {
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.color !== undefined) dbUpdates.color = updates.color;
    if (updates.isPublic !== undefined) dbUpdates.is_public = updates.isPublic;

    const { data, error } = await supabase.from("decks").update(dbUpdates).eq("id", id).select().single();
    if (data && !error) {
      setDecks(prev => prev.map(d => (d.id === id ? dbToDeck(data) : d)));
      // refresh public deck list too
      if (updates.isPublic !== undefined) {
        setPublicDecks(prev => {
          if (updates.isPublic) {
            const already = prev.find((d) => d.id === id);
            if (already) return prev.map(d => (d.id === id ? dbToDeck(data) : d));
            return [...prev, dbToDeck(data)];
          } else {
            return prev.filter(d => d.id !== id);
          }
        });
      }
    }
  };

  const importPublicDeck = async (publicDeckId: string): Promise<string | null> => {
    if (!user) return null;
    const { data: deckData, error: deckError } = await supabase.from("decks").select("*").eq("id", publicDeckId).single();
    if (deckError || !deckData) return null;

    const newDeckName = `Copy of ${deckData.name}`;
    const { data: createdDeck } = await supabase.from("decks").insert({
      user_id: user.id,
      name: newDeckName,
      color: deckData.color,
      is_public: false,
    }).select().single();
    if (!createdDeck) return null;

    const { data: cardsData } = await supabase.rpc("get_public_deck_cards", { deck_id_param: publicDeckId });
    if (cardsData) {
      const insertRows = cardsData.map((row: any) => ({
        user_id: user.id,
        question: row.question,
        answer: row.answer,
        image_url: row.image_url,
        image_side: row.image_side,
        deck_id: createdDeck.id,
        interval_days: 0,  // Reset to new card status
        ease: 2.5,         // Reset to new card status
        next_review: new Date().toISOString(),  // Reset to now
      }));
      const { data: newCards } = await supabase.from("cards").insert(insertRows).select();
      if (newCards) setCards(prev => [...prev, ...newCards.map(dbToCard)]);
    }

    setDecks(prev => [...prev, dbToDeck(createdDeck)]);
    return createdDeck.id;
  };

  const importCards = async (imported: { question: string; answer: string; imageUrl?: string }[], deckId?: string) => {
    if (!user) return;
    const rows = imported.map(c => ({
      user_id: user.id,
      question: c.question,
      answer: c.answer,
      image_url: c.imageUrl ?? null,
      deck_id: deckId ?? null,
    }));
    const { data, error } = await supabase.from("cards").insert(rows).select();
    if (data && !error) setCards(prev => [...prev, ...data.map(dbToCard)]);
  };

  return {
    cards, decks, publicDecks, reviewLog, loading,
    addCard, updateCard, reviewCardDb, deleteCard,
    addDeck, updateDeck, deleteDeck, importCards, importPublicDeck,
  };
}
