-- Admin simulate pins hype_states until this timestamp so hype-tick does not zero it out.

alter table public.hype_states
  add column if not exists simulated_until timestamptz;
