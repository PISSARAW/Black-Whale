import { loadCatalogue } from '../catalogue.js'
import { auditTrajectories } from '../trajectory-audit.js'

const report = auditTrajectories(loadCatalogue().characters)
process.stdout.write(JSON.stringify(report, null, 2) + '\n')
