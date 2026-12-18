-- The Rabbit has two spellings. Keep the public slug referenced by chapter 380
-- and carry forward the earlier character, body and consciousness history.
DO $$
DECLARE
  old_id text := (SELECT id FROM "Character" WHERE slug = 'pyon');
  kept_id text := (SELECT id FROM "Character" WHERE slug = 'piyon');
  old_body text := (SELECT id FROM "Body" WHERE "originalCharacterId" = old_id);
  kept_body text := (SELECT id FROM "Body" WHERE "originalCharacterId" = kept_id);
  old_mind text := (SELECT id FROM "Consciousness" WHERE "originCharacterId" = old_id);
  kept_mind text := (SELECT id FROM "Consciousness" WHERE "originCharacterId" = kept_id);
  pair record;
BEGIN
  IF old_id IS NULL THEN RETURN; END IF;
  IF kept_id IS NULL THEN
    UPDATE "Character" SET slug = 'piyon', "canonicalName" = 'Piyon',
      aliases = ARRAY['Pyon','Rabbit'] WHERE id = old_id;
    RETURN;
  END IF;

  UPDATE "Character" SET aliases = ARRAY['Pyon','Rabbit'],
    "firstVisibleEventId" = (SELECT "firstVisibleEventId" FROM "Character" WHERE id = old_id)
    WHERE id = kept_id;

  -- Move the dependent rows before retiring either identity. Never cascade
  -- away a state, an occupancy, or a source attached to a presence.
  IF kept_body IS NULL THEN
    UPDATE "Body" SET "originalCharacterId" = kept_id WHERE id = old_body;
  ELSIF old_body IS NOT NULL THEN
    UPDATE "Body" SET "firstVisibleEventId" =
      (SELECT "firstVisibleEventId" FROM "Body" WHERE id = old_body) WHERE id = kept_body;
    UPDATE "Presence" SET "entityId" = kept_body WHERE "entityId" = old_body;
    UPDATE "AppearanceState" SET "entityId" = kept_body WHERE "entityId" = old_body;
    UPDATE "BodyState" SET "bodyId" = kept_body WHERE "bodyId" = old_body;
    UPDATE "BodyOccupancy" SET "bodyId" = kept_body WHERE "bodyId" = old_body;
    DELETE FROM "Body" WHERE id = old_body;
  END IF;
  IF kept_mind IS NULL THEN
    UPDATE "Consciousness" SET "originCharacterId" = kept_id WHERE id = old_mind;
  ELSIF old_mind IS NOT NULL THEN
    UPDATE "Consciousness" SET "firstVisibleEventId" =
      (SELECT "firstVisibleEventId" FROM "Consciousness" WHERE id = old_mind) WHERE id = kept_mind;
    UPDATE "ConsciousnessState" SET "consciousnessId" = kept_mind WHERE "consciousnessId" = old_mind;
    UPDATE "BodyOccupancy" SET "consciousnessId" = kept_mind WHERE "consciousnessId" = old_mind;
    DELETE FROM "Consciousness" WHERE id = old_mind;
  END IF;

  FOR pair IN SELECT * FROM (VALUES
    ('CHARACTER',old_id,kept_id), ('BODY',old_body,kept_body),
    ('CONSCIOUSNESS',old_mind,kept_mind)
  ) AS ids(kind,src,dst) WHERE src IS NOT NULL AND dst IS NOT NULL LOOP
    UPDATE "Fact" SET "subjectId" = pair.dst WHERE "subjectType"::text = pair.kind AND "subjectId" = pair.src;
    UPDATE "Belief" SET "subjectId" = pair.dst WHERE "subjectType" = pair.kind AND "subjectId" = pair.src;
    UPDATE "EventParticipation" SET "participantId" = pair.dst
      WHERE "participantType" = pair.kind AND "participantId" = pair.src;
  END LOOP;
  UPDATE "AppearanceState" SET "appearanceCharacterId" = kept_id WHERE "appearanceCharacterId" = old_id;
  UPDATE "AffiliationMembership" SET "characterId" = kept_id WHERE "characterId" = old_id;
  UPDATE "CharacterRole" SET "characterId" = kept_id WHERE "characterId" = old_id;
  UPDATE "CharacterAssignment" SET "characterId" = kept_id WHERE "characterId" = old_id;
  UPDATE "CharacterAssignment" SET "assignedPrinceId" = kept_id WHERE "assignedPrinceId" = old_id;
  UPDATE "NenAbility" SET "ownerId" = kept_id WHERE "ownerId" = old_id;
  UPDATE "KnowledgeState" SET "observerCharacterId" = kept_id WHERE "observerCharacterId" = old_id;
  UPDATE "KnowledgeState" SET "sourceCharacterId" = kept_id WHERE "sourceCharacterId" = old_id;
  UPDATE "Belief" SET "observerCharacterId" = kept_id WHERE "observerCharacterId" = old_id;
  UPDATE "Faction" SET "leaderId" = kept_id WHERE "leaderId" = old_id;
  UPDATE "InformationTransferEvent" SET "senderId" = kept_id WHERE "senderId" = old_id;
  UPDATE "InformationTransferEvent" SET "receiverIds" = array_replace("receiverIds",old_id,kept_id)
    WHERE old_id = ANY("receiverIds");
  DELETE FROM "Character" WHERE id = old_id;
END $$;
