-- Migration: Fix permanent discounts (discount_end_date IS NULL) in get_user_cart
-- Description: Allows discounts without an expiration date to apply in Cart & Checkout.

CREATE OR REPLACE FUNCTION public.get_user_cart(p_user_id uuid, OUT cart_id uuid, OUT cart_name text, OUT is_pos boolean, OUT items jsonb)
 RETURNS record
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_cart_id uuid;
    v_cart_name text;
    v_is_pos boolean;
    v_items jsonb;
BEGIN
    SELECT id, name, COALESCE(public.carts.is_pos, false)
    INTO v_cart_id, v_cart_name, v_is_pos
    FROM public.carts
    WHERE user_id = p_user_id AND is_active = true
    ORDER BY updated_at DESC
    LIMIT 1;

    IF v_cart_id IS NULL THEN
        INSERT INTO public.carts (user_id, name, is_active, is_pos)
        VALUES (p_user_id, 'Carrito Principal', true, false)
        RETURNING id, name, false INTO v_cart_id, v_cart_name, v_is_pos;
    END IF;

    SELECT jsonb_agg(item_data)
    INTO v_items
    FROM (
        -- Cards
        SELECT jsonb_build_object(
            'id', ci.id,
            'product_id', p.id,
            'printing_id', p.printing_id,
            'quantity', ci.quantity,
            'price', CASE WHEN COALESCE(p.discount_percentage, 0) > 0 AND (p.discount_end_date IS NULL OR p.discount_end_date > now())
                          THEN ROUND(p.price * (1 - p.discount_percentage / 100.0), 2)
                          ELSE COALESCE(p.price, 0) END,
            'original_price', COALESCE(p.price, 0),
            'discount_percentage', CASE WHEN COALESCE(p.discount_percentage, 0) > 0 AND (p.discount_end_date IS NULL OR p.discount_end_date > now())
                                        THEN p.discount_percentage
                                        ELSE 0 END,
            'name', p.name,
            'image_url', p.image_url,
            'set_code', p.set_code,
            'finish', COALESCE(p.finish, 'nonfoil'),
            'stock', COALESCE(p.stock, 0),
            'is_accessory', false
        ) as item_data
        FROM public.cart_items ci
        JOIN public.products p ON ci.product_id = p.id
        WHERE ci.cart_id = v_cart_id

        UNION ALL

        -- Accessories
        SELECT jsonb_build_object(
            'id', ci.id,
            'accessory_id', a.id,
            'product_id', null,
            'printing_id', null,
            'quantity', ci.quantity,
            'price', CASE WHEN COALESCE(a.discount_percentage, 0) > 0 AND (a.discount_until IS NULL OR a.discount_until > now())
                          THEN ROUND(a.price * (1 - a.discount_percentage / 100.0), 2)
                          ELSE COALESCE(a.price, 0) END,
            'original_price', COALESCE(a.price, 0),
            'discount_percentage', CASE WHEN COALESCE(a.discount_percentage, 0) > 0 AND (a.discount_until IS NULL OR a.discount_until > now())
                                        THEN a.discount_percentage
                                        ELSE 0 END,
            'name', a.name,
            'image_url', a.image_url,
            'set_code', a.category,
            'finish', 'standard',
            'stock', COALESCE(a.stock, 0),
            'is_accessory', true
        ) as item_data
        FROM public.cart_items ci
        JOIN public.accessories a ON ci.accessory_id = a.id
        WHERE ci.cart_id = v_cart_id
    ) sub;

    cart_id := v_cart_id;
    cart_name := v_cart_name;
    is_pos := v_is_pos;
    items := COALESCE(v_items, '[]'::jsonb);
END;
$function$;
