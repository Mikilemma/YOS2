const pileKeys = new Set(['structureNo','pileNo','diameterMm','soilFormation','centerX','centerY','cutOffLevel','platformLevel','topCasingLevel','pileToeLevel','pileLength','emptyBoring','casingLength','boringDepth','boringStartTime','boringFinishTime','boringTool','boreStability','totalDrilledDepth','reinforcementStart','reinforcementFinish','mainBarDiameter','mainBarCount','stiffenerDiameter','stiffenerSpacing','spiralDiameter','spiralPitch','spiralLength','overlapLengths','theoreticalConcrete','actualConcrete','remarks','entryNote','concreteDeliveries']);
const tiebackKeys = new Set(['anchorNo','layer','level','dateCored','dateDrilled','drillStartTime','drillFinishTime','strandNailLength','drillingDepth','inclination','drillRig','drillingMethod','insertedDate','insertedTime','groutDate','groutTime','cementUsed','breakTime','postGroutDate','postGroutTime','postGroutPressure','postGroutCement','entryNote']);
const numericKeys = new Set(['diameterMm','cutOffLevel','platformLevel','topCasingLevel','pileToeLevel','pileLength','emptyBoring','casingLength','boringDepth','totalDrilledDepth','mainBarDiameter','mainBarCount','stiffenerDiameter','stiffenerSpacing','spiralDiameter','spiralPitch','spiralLength','theoreticalConcrete','actualConcrete','level','strandNailLength','drillingDepth','inclination','cementUsed','postGroutPressure','postGroutCement']);
const recordKeys = ['checked','checkedAt','checkedBy','checkComment','createdAt','createdBy','date','id','kind','payload','projectId','recordNo'].sort();
const isoDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(`${value}T00:00:00Z`));

function validatePayload(record) {
  const keys = record.kind === 'pile' ? pileKeys : tiebackKeys;
  if (!record.payload || typeof record.payload !== 'object' || Array.isArray(record.payload) || Object.keys(record.payload).some(key => !keys.has(key))) throw new Error('Field record has unsupported form fields.');
  for (const [key, value] of Object.entries(record.payload)) {
    if (key === 'concreteDeliveries') {
      if (record.kind !== 'pile' || !Array.isArray(value) || value.length > 50 || value.some(row => !row || typeof row !== 'object' || Array.isArray(row) || Object.keys(row).some(name => !['truck','volume','level','time','slump','cubes'].includes(name)) || Object.values(row).some(item => typeof item !== 'string' || item.length > 180))) throw new Error('Concrete delivery rows are invalid.');
      for (const row of value) if (row.volume && (!Number.isFinite(Number(row.volume)) || Number(row.volume) < 0)) throw new Error('Concrete delivery volume must be zero or greater.');
      continue;
    }
    if (typeof value !== 'string' || value.length > (key === 'entryNote' || key === 'remarks' ? 1000 : 240)) throw new Error('Field record values must be text within the field limits.');
    if (numericKeys.has(key) && value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0)) throw new Error(`${key} must be a non-negative number.`);
  }
}

export function validateFieldRecordChanges(before, next, user, isProjectAssigned) {
  const oldRows = before.fieldRecords || [], rows = next.fieldRecords;
  if (!Array.isArray(rows) || rows.length < oldRows.length) throw new Error('Field records cannot be deleted.');
  if (new Set(rows.map(row => row?.id)).size !== rows.length) throw new Error('Duplicate field record identifier.');
  if (oldRows.some((row, index) => rows[index]?.id !== row.id)) throw new Error('Field records are append-only.');
  for (const row of rows) if (JSON.stringify(rowKeys(row)) !== JSON.stringify(recordKeys)) throw new Error('Field record shape is invalid.');

  const added = rows.slice(oldRows.length), changed = [];
  const changedRows = rows.slice(0, oldRows.length).filter((row, index) => JSON.stringify(row) !== JSON.stringify(oldRows[index]));
  for (const row of added) {
    const project = before.projects.find(item => item.id === row.projectId);
    if (!['Site Engineer','Superadministrator'].includes(user.role) || row.createdBy !== user.id || !project || project.status !== 'Active' || project.legacyImported || !isProjectAssigned(user, project) || !row.id || row.id.length > 100 || !row.recordNo?.trim() || row.recordNo.length > 80 || !isoDate(row.date) || !Number.isFinite(Date.parse(row.createdAt)) || !['pile','tieback'].includes(row.kind) || row.checked !== false || row.checkedBy !== null || row.checkedAt !== null || row.checkComment !== '') throw new Error('A field record requires a valid type, active assigned project, date, record number and Site Engineer author.');
    validatePayload(row);
  }
  for (const row of changedRows) {
    const prior = oldRows.find(item => item.id === row.id), project = before.projects.find(item => item.id === row.projectId);
    const immutableNext = { ...row, checked: prior.checked, checkedBy: prior.checkedBy, checkedAt: prior.checkedAt, checkComment: prior.checkComment };
    if (!prior || prior.checked || (user.role !== 'Superadministrator' && user.id === prior.createdBy) || !['Project Coordinator','Project Manager','Superadministrator'].includes(user.role) || !project || !isProjectAssigned(user, project) || JSON.stringify(immutableNext) !== JSON.stringify(prior) || row.checked !== true || row.checkedBy !== user.id || !Number.isFinite(Date.parse(row.checkedAt)) || typeof row.checkComment !== 'string' || row.checkComment.length > 500) throw new Error('Only an assigned Project Coordinator or Project Manager can check an unmodified field record.');
    changed.push(row);
  }
  return { added, changed };
}

function rowKeys(row) { return Object.keys(row || {}).sort(); }
