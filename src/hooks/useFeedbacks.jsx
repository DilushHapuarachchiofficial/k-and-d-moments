import { useCallback, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js';

const LOCAL_FEEDBACKS_KEY = 'kd_moments_feedbacks_v1';
const LOCAL_REACTIONS_KEY = 'kd_moments_feedback_reactions_v1';
const VISITOR_ID_KEY = 'kd_moments_visitor_id_v1';

export function getOrCreateVisitorId() {
  try {
    let existing = localStorage.getItem(VISITOR_ID_KEY);
    if (!existing || existing.length < 8) {
      existing =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? `v-${crypto.randomUUID()}`
          : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_ID_KEY, existing);
    }
    return existing;
  } catch {
    return `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function readLocalFeedbacks() {
  try {
    const raw = localStorage.getItem(LOCAL_FEEDBACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalFeedbacks(list) {
  try {
    localStorage.setItem(LOCAL_FEEDBACKS_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

function readLocalReactions() {
  try {
    const raw = localStorage.getItem(LOCAL_REACTIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalReactions(map) {
  try {
    localStorage.setItem(LOCAL_REACTIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function mapPublicRow(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    message: row.message,
    likesCount: Number(row.likes_count ?? 0),
    dislikesCount: Number(row.dislikes_count ?? 0),
    createdAt: row.created_at,
    myReaction: row.my_reaction || null,
  };
}

function mapAdminRow(row) {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerEmail: row.customer_email || '',
    message: row.message,
    likesCount: Number(row.likes_count ?? 0),
    dislikesCount: Number(row.dislikes_count ?? 0),
    isVisible: Boolean(row.is_visible),
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

function friendlyFeedbackError(error, fallback) {
  const msg = String(error?.message || '');
  if (/get_public_feedbacks|submit_feedback|react_to_feedback|relation .*feedbacks/i.test(msg)) {
    return 'Feedback storage is not set up in Supabase yet. Please run 004_add_feedbacks.sql in the Supabase SQL Editor.';
  }
  return msg || fallback;
}

export function usePublicFeedbacks() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      const reactions = readLocalReactions();
      const visible = readLocalFeedbacks()
        .filter((f) => f.isVisible !== false)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((f) => ({
          id: f.id,
          customerName: f.customerName,
          message: f.message,
          likesCount: Number(f.likesCount ?? 0),
          dislikesCount: Number(f.dislikesCount ?? 0),
          createdAt: f.createdAt,
          myReaction: reactions[f.id] || null,
        }));
      setFeedbacks(visible);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const visitorId = getOrCreateVisitorId();
      const { data, error: rpcError } = await supabase.rpc('get_public_feedbacks', {
        p_visitor_id: visitorId,
      });

      if (rpcError) {
        setError(friendlyFeedbackError(rpcError, 'Could not load client reflections.'));
        setFeedbacks([]);
      } else {
        setFeedbacks((data || []).map(mapPublicRow));
      }
    } catch (err) {
      setError(friendlyFeedbackError(err, 'Could not load client reflections.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const submitFeedback = useCallback(async ({ customerName, customerEmail, message }) => {
    const cleanName = String(customerName || '').trim();
    const cleanEmail = String(customerEmail || '').trim().toLowerCase();
    const cleanMessage = String(message || '').trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      throw new Error('Please enter your name (2–100 characters).');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 1000) {
      throw new Error('Please write a short feedback message (5–1000 characters).');
    }

    if (!isSupabaseConfigured || !supabase) {
      const now = new Date().toISOString();
      const newItem = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `fb-${Date.now()}`,
        customerName: cleanName,
        customerEmail: cleanEmail,
        message: cleanMessage,
        likesCount: 0,
        dislikesCount: 0,
        isVisible: true,
        createdAt: now,
        updatedAt: now,
      };
      const all = readLocalFeedbacks();
      writeLocalFeedbacks([newItem, ...all]);
      const publicItem = {
        id: newItem.id,
        customerName: newItem.customerName,
        message: newItem.message,
        likesCount: 0,
        dislikesCount: 0,
        createdAt: newItem.createdAt,
        myReaction: null,
      };
      setFeedbacks((prev) => [publicItem, ...prev]);
      return publicItem;
    }

    const { data, error: rpcError } = await supabase.rpc('submit_feedback', {
      p_customer_name: cleanName,
      p_customer_email: cleanEmail,
      p_message: cleanMessage,
    });

    if (rpcError) {
      throw new Error(friendlyFeedbackError(rpcError, 'Could not submit your feedback. Please try again.'));
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      await refresh();
      return null;
    }
    const mapped = mapPublicRow(row);
    setFeedbacks((prev) => [mapped, ...prev.filter((f) => f.id !== mapped.id)]);
    return mapped;
  }, [refresh]);

  const reactToFeedback = useCallback(async (feedbackId, reaction) => {
    if (!feedbackId || !['like', 'dislike'].includes(reaction)) return;

    let snapshot = null;
    setFeedbacks((prev) =>
      prev.map((item) => {
        if (item.id !== feedbackId) return item;
        snapshot = item;
        const prevReaction = item.myReaction;
        const nextReaction = prevReaction === reaction ? null : reaction;
        let likes = item.likesCount;
        let dislikes = item.dislikesCount;
        if (prevReaction === 'like') likes = Math.max(0, likes - 1);
        if (prevReaction === 'dislike') dislikes = Math.max(0, dislikes - 1);
        if (nextReaction === 'like') likes += 1;
        if (nextReaction === 'dislike') dislikes += 1;
        return { ...item, likesCount: likes, dislikesCount: dislikes, myReaction: nextReaction };
      })
    );

    if (!isSupabaseConfigured || !supabase) {
      const reactions = readLocalReactions();
      const prevReaction = reactions[feedbackId] || null;
      const nextReaction = prevReaction === reaction ? null : reaction;
      if (nextReaction) reactions[feedbackId] = nextReaction;
      else delete reactions[feedbackId];
      writeLocalReactions(reactions);

      const updatedList = readLocalFeedbacks().map((f) => {
        if (f.id !== feedbackId) return f;
        let likes = Number(f.likesCount ?? 0);
        let dislikes = Number(f.dislikesCount ?? 0);
        if (prevReaction === 'like') likes = Math.max(0, likes - 1);
        if (prevReaction === 'dislike') dislikes = Math.max(0, dislikes - 1);
        if (nextReaction === 'like') likes += 1;
        if (nextReaction === 'dislike') dislikes += 1;
        return { ...f, likesCount: likes, dislikesCount: dislikes };
      });
      writeLocalFeedbacks(updatedList);
      return;
    }

    try {
      const visitorId = getOrCreateVisitorId();
      const { data, error: rpcError } = await supabase.rpc('react_to_feedback', {
        p_feedback_id: feedbackId,
        p_visitor_id: visitorId,
        p_reaction: reaction,
      });

      if (rpcError) {
        throw rpcError;
      }

      const row = Array.isArray(data) ? data[0] : data;
      if (row) {
        setFeedbacks((prev) =>
          prev.map((item) =>
            item.id === feedbackId
              ? {
                  ...item,
                  likesCount: Number(row.likes_count ?? item.likesCount),
                  dislikesCount: Number(row.dislikes_count ?? item.dislikesCount),
                  myReaction: row.my_reaction || null,
                }
              : item
          )
        );
      }
    } catch (err) {
      if (snapshot) {
        setFeedbacks((prev) => prev.map((item) => (item.id === feedbackId ? snapshot : item)));
      }
      throw new Error(friendlyFeedbackError(err, 'Could not save your reaction. Please try again.'));
    }
  }, []);

  return {
    feedbacks,
    loading,
    error,
    refresh,
    submitFeedback,
    reactToFeedback,
  };
}

export function useAdminFeedbacks() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    if (!isSupabaseConfigured || !supabase) {
      const list = readLocalFeedbacks()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((f) => ({
          id: f.id,
          customerName: f.customerName,
          customerEmail: f.customerEmail || '',
          message: f.message,
          likesCount: Number(f.likesCount ?? 0),
          dislikesCount: Number(f.dislikesCount ?? 0),
          isVisible: f.isVisible !== false,
          createdAt: f.createdAt,
          updatedAt: f.updatedAt || f.createdAt,
        }));
      setFeedbacks(list);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error: queryError } = await supabase
        .from('feedbacks')
        .select('*')
        .order('created_at', { ascending: false });

      if (queryError) {
        setError(friendlyFeedbackError(queryError, 'Could not load feedbacks.'));
        setFeedbacks([]);
      } else {
        setFeedbacks((data || []).map(mapAdminRow));
      }
    } catch (err) {
      setError(friendlyFeedbackError(err, 'Could not load feedbacks.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const setVisibility = useCallback(
    async (id, isVisible) => {
      setFeedbacks((prev) => prev.map((f) => (f.id === id ? { ...f, isVisible } : f)));

      if (!isSupabaseConfigured || !supabase) {
        const next = readLocalFeedbacks().map((f) =>
          f.id === id ? { ...f, isVisible, updatedAt: new Date().toISOString() } : f
        );
        writeLocalFeedbacks(next);
        return;
      }

      const { error: updateError } = await supabase
        .from('feedbacks')
        .update({ is_visible: isVisible, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (updateError) {
        await refresh();
        throw new Error(friendlyFeedbackError(updateError, 'Could not update feedback visibility.'));
      }
    },
    [refresh]
  );

  const deleteFeedback = useCallback(
    async (id) => {
      const prevList = feedbacks;
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));

      if (!isSupabaseConfigured || !supabase) {
        const next = readLocalFeedbacks().filter((f) => f.id !== id);
        writeLocalFeedbacks(next);
        return;
      }

      const { error: delError } = await supabase.from('feedbacks').delete().eq('id', id);
      if (delError) {
        setFeedbacks(prevList);
        throw new Error(friendlyFeedbackError(delError, 'Could not delete feedback.'));
      }
    },
    [feedbacks]
  );

  return {
    feedbacks,
    loading,
    error,
    refresh,
    setVisibility,
    deleteFeedback,
  };
}
