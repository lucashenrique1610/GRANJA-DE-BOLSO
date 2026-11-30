ALTER TABLE IF EXISTS public.compras
  ADD COLUMN IF NOT EXISTS feed_bag_weight_kg NUMERIC,
  ADD COLUMN IF NOT EXISTS feed_quantity_kg NUMERIC,
  ADD COLUMN IF NOT EXISTS feed_remaining_kg NUMERIC,
  ADD COLUMN IF NOT EXISTS feed_nutritional_table JSONB;

ALTER TABLE IF EXISTS public.manejo_registros
  ADD COLUMN IF NOT EXISTS formulation_id UUID REFERENCES public.formulacoes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS purchased_feed_purchase_id UUID
    REFERENCES public.compras(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_manejo_registros_purchased_feed_purchase_id
  ON public.manejo_registros(purchased_feed_purchase_id);
