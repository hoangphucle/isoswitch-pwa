-- Additive fields for the existing device_edits approval workflow.
-- No official device data is updated by this migration.

ALTER TABLE public.device_edits
  ADD COLUMN IF NOT EXISTS before_snapshot jsonb,
  ADD COLUMN IF NOT EXISTS after_snapshot jsonb,
  ADD COLUMN IF NOT EXISTS protection_parameters jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS p text NOT NULL DEFAULT '';

-- Approved parameter values live with the official device record. Admin approval
-- tooling can apply after_snapshot.protection_parameters atomically together
-- with the other approved fields.
ALTER TABLE public.devices
  ADD COLUMN IF NOT EXISTS protection_parameters jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.isofind_equipment
  ADD COLUMN IF NOT EXISTS protection_parameters jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS p text NOT NULL DEFAULT '';

-- Apply an edit only when an existing admin workflow changes its status to an
-- approved value. Pending and rejected proposals never touch official data.
CREATE OR REPLACE FUNCTION public.apply_isofind_approved_device_edit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IN ('approved', 'accepted')
     AND OLD.status IS DISTINCT FROM NEW.status THEN
    UPDATE public.devices
    SET kks = NEW.kks,
        cap = NEW.cap,
        mc = NEW.mc,
        name_en = NEW.name_en,
        name_vi = NEW.name_vi,
        p = NEW.p,
        detail_info = NEW.detail_info,
        protection_parameters = COALESCE(NEW.protection_parameters, '[]'::jsonb),
        updated_by = COALESCE(NEW.author, updated_by),
        updated_at = now()
    WHERE kks = OLD.kks
       OR (OLD.mc IS NOT NULL AND OLD.mc <> '' AND mc = OLD.mc);

    UPDATE public.isofind_equipment
    SET kks = NEW.kks,
        name_en = NEW.name_en,
        name_vi = NEW.name_vi,
        p = NEW.p,
        detail_info = NEW.detail_info,
        protection_parameters = COALESCE(NEW.protection_parameters, '[]'::jsonb),
        updated_by = COALESCE(NEW.author, updated_by),
        updated_at = now()
    WHERE kks = OLD.kks;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS apply_isofind_approved_device_edit_trigger
  ON public.device_edits;
CREATE TRIGGER apply_isofind_approved_device_edit_trigger
AFTER UPDATE OF status ON public.device_edits
FOR EACH ROW
EXECUTE FUNCTION public.apply_isofind_approved_device_edit();
