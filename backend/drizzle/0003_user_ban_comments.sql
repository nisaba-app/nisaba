CREATE OR REPLACE FUNCTION sync_user_comment_visibility()
RETURNS TRIGGER AS $$
BEGIN
  -- User banned, hide visible comments
  IF NEW.banned = true AND OLD.banned IS DISTINCT FROM true THEN
    UPDATE comments
    SET status = 'hidden'
    WHERE user_id = NEW.id 
      AND status = 'visible';

  -- User unbanned, restore ban-hidden comments
  ELSIF NEW.banned = false AND OLD.banned IS DISTINCT FROM false THEN
    UPDATE comments
    SET status = 'visible'
    WHERE user_id = NEW.id 
      AND status = 'hidden';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_user_comment_visibility ON users;
CREATE TRIGGER trg_sync_user_comment_visibility
  AFTER UPDATE OF banned ON users
  FOR EACH ROW
  WHEN (OLD.banned IS DISTINCT FROM NEW.banned)
  EXECUTE FUNCTION sync_user_comment_visibility();