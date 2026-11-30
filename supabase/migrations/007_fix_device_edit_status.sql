-- Fix for the existing edit_status enum: this workflow uses only 'approved'.
-- Do not rerun 006; replacing the trigger function is sufficient.

CREATE OR REPLACE FUNCTION public.apply_isofind_approved_device_edit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved'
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
