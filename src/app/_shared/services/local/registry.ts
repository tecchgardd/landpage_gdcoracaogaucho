// Importa todos os módulos que registram comandos (command('nome', ...)). Usado só pelas rotas do servidor.
import './accounts';
import './adminCatalog';
import './adminPeople';
import './bulkImport';
import './clients';
import './commerce';
import './course';
import './deadlines';
import './eventTables';
import './finance';
import './inbox';
import './settings';
import './staffSession';
import './termSigning';
import './pendencies';
import './workflow';
export { commandNamed, commandNames } from './command';
