CREATE OR REPLACE FUNCTION delete_user_comments()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE comments
  SET status = 'deleted', content = '[deleted]', user_id = NULL
  WHERE user_id = OLD.id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_delete_user_comments ON users;
CREATE TRIGGER trigger_delete_user_comments
  BEFORE DELETE ON users
  FOR EACH ROW
  EXECUTE FUNCTION delete_user_comments();
