CREATE TABLE nhat_ky_agent (
  id         BIGSERIAL PRIMARY KEY,
  luc        TIMESTAMPTZ NOT NULL DEFAULT now(),
  agent      TEXT NOT NULL,
  phieu      TEXT,
  hanh_dong  TEXT NOT NULL CHECK (hanh_dong IN ('doc','de_xuat','thuc_thi')),
  ket_qua    JSONB,
  token_vao  INT,
  token_ra   INT
);
INSERT INTO nhat_ky_agent (agent, phieu, hanh_dong, ket_qua, token_vao, token_ra) VALUES
 ('agent-du-lieu','PHIEU-03','doc','{"mon":"com ga"}',5200,640),
 ('agent-noi-dung','PHIEU-04','de_xuat','{"so_bai":3}',7400,1800);
SELECT agent, hanh_dong, token_vao + token_ra AS tong_token FROM nhat_ky_agent ORDER BY id;
