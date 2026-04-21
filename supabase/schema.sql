-- Supabase Schema for ykctrtr refactor

-- Profiles (Users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  login_id TEXT UNIQUE NOT NULL,
  name TEXT,
  auth JSONB DEFAULT '{}'::jsonb,
  delete_flag BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Territories (trtr)
CREATE TABLE territories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  fileno TEXT,
  name TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  data JSONB DEFAULT '{}'::jsonb,
  last_visit TEXT,
  last_met TEXT,
  last_age_sex JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Visits (trtr_visit)
CREATE TABLE visits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  visit_date TIMESTAMP WITH TIME ZONE NOT NULL,
  visit_result TEXT,
  visit_status TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Board Messages
CREATE TABLE board_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Service Records (find_service)
CREATE TABLE service_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  territory_id UUID REFERENCES territories(id) ON DELETE CASCADE,
  visit_date DATE NOT NULL,
  visitor_name TEXT,
  result TEXT,
  notes TEXT,
  status TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- App Settings
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

-- RLS
ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read all" ON service_records FOR SELECT USING (auth.role() = 'authenticated');

-- Statistics Function (for grouping by result)
CREATE OR REPLACE FUNCTION get_service_stats(start_date DATE, end_date DATE)
RETURNS TABLE (result_label TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT result, count(*)
  FROM service_records
  WHERE visit_date >= start_date AND visit_date <= end_date
  GROUP BY result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Realtime Setup
ALTER PUBLICATION supabase_realtime ADD TABLE service_records;
ALTER PUBLICATION supabase_realtime ADD TABLE territories;
ALTER PUBLICATION supabase_realtime ADD TABLE board_messages;
