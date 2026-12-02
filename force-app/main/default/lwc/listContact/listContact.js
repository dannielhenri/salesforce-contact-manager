import { LightningElement, api, wire } from 'lwc';
import LightningConfirm from 'lightning/confirm';
import getContactByAccountId from '@salesforce/apex/ContactController.getContactByAccountId';
import getAccounts from '@salesforce/apex/ContactController.getAccounts';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import { deleteRecord } from 'lightning/uiRecordApi';

export default class ListContact extends LightningElement {
  phone = '';

handlePhoneChange(event) {
    let telefone = event.target.value.replace(/\D/g, '');

    if (telefone.length > 11) {
        telefone = telefone.slice(0, 11);
    }

    if (telefone.length > 2) {
        telefone = telefone.replace(
            /^(\d{2})(\d)/,
            '($1) $2'
        );
    }

    if (telefone.length > 10) {
        telefone = telefone.replace(
            /(\d{5})(\d{4})$/,
            '$1-$2'
        );
    }

    this.phone = telefone;
}

validatePhone() {
    const telefoneLimpo = this.phone.replace(/\D/g, '');

    const regex = /^\d{11}$/;

    return regex.test(telefoneLimpo);
}

handleSubmit(event) {
    event.preventDefault();

    const telefoneValido = this.checkPhoneValidity();

    if (!telefoneValido) {
        return;
    }
    const fields = event.detail.fields;

fields.Phone = this.phone;

this.template.querySelector('lightning-record-edit-form').submit(fields);
}



checkPhoneValidity() {
    const campoTelefone = this.template.querySelector('[data-id="phone"]');

    if (!this.validatePhone()) {
        campoTelefone.setCustomValidity(
            'Informe um telefone com DDD e 9 dígitos.'
        );
    } else {
        campoTelefone.setCustomValidity('');
    }

    return campoTelefone.reportValidity();
}
    @api recordId;

    data = [];
    accounts = [];
    selectedAccountId;
    allContacts = [];
    searchTerm = '';
    error;
    isModalOpen = false;
    selectedContactId;
    isEditing = false;
    wiredContactsResult;

    columns = [
    { 
    label: 'Nome', fieldName: 'Name',sortable: true},
    { label: 'Email', fieldName: 'Email' },
    { label: 'Telefone', fieldName: 'Phone' },
    { label: 'Cargo', fieldName: 'Title' },
    {
        type: 'action',
        typeAttributes: {
            rowActions: [
                { label: 'Editar', name: 'edit' },
                { label: 'Excluir', name: 'delete' }
            ]
        }
    }
];

    @wire(getAccounts)
wiredAccounts({ error, data }) {
    if (data) {
        this.accounts = data.map(account => ({
            label: account.Name,
            value: account.Id
        }));
    } else if (error) {
        this.error = error.body?.message || 'Erro ao carregar contas.';
    }
}

get activeAccountId() {
    return this.selectedAccountId || this.recordId;
}

get showEmptyMessage() {
    return this.data.length === 0;
}

get hasNoContacts() {
    return this.allContacts.length === 0;
}

    @wire(getContactByAccountId, { contaID: '$activeAccountId' })
wiredContacts(result) {
    this.wiredContactsResult = result;

    const { error, data } = result;

    if (error) {
        this.error = error;
        this.data = [];
        this.allContacts = [];
    } else if (data) {
        this.allContacts = data;
        this.data = data;
        this.error = undefined;
    }

    }

    handleNewContact() {
    this.selectedContactId = undefined;
    this.isEditing = false;
    this.isModalOpen = true;
    this.phone = '';
}

handleAccountChange(event) {
    this.selectedAccountId = event.detail.value;
}

handleSearch(event) {
    this.searchTerm = event.target.value.toLowerCase();
    this.filterContacts();
}

handleClearSearch() {
    this.searchTerm = '';
    this.filterContacts();
}

handleSort(event) {
    const { fieldName, sortDirection } = event.detail;
    this.sortedBy = fieldName;
    this.sortDirection = sortDirection;
    const dadosOrdenados = [...this.data];

    dadosOrdenados.sort((a, b) => {
        const valorA = (a[fieldName] || '').toLowerCase();
        const valorB = (b[fieldName] || '').toLowerCase();
        let resultado = 0;

        if (valorA > valorB) {
            resultado = 1;
        } else if (valorA < valorB) {
            resultado = -1;
        }

        if (sortDirection === 'desc') {
            resultado *= -1;
        }

        return resultado;
    });
     this.data = dadosOrdenados;
}

filterContacts() {
    const search = this.searchTerm;
    const telefonePesquisa = search.replace(/\D/g, '');

    this.data = this.allContacts.filter(contact => {
      const telefoneContato = (contact.Phone || '').replace(/\D/g, '');
        return (
            contact.Name.toLowerCase().includes(search) ||
            (contact.Email || '').toLowerCase().includes(search) ||
            (telefonePesquisa !== '' && telefoneContato.includes(telefonePesquisa))
        );
    });
}

    handleCloseModal() {
    this.isModalOpen = false;
    this.selectedContactId = undefined;
    this.isEditing = false;
}

    handleRowAction(event) {
    const actionName = event.detail.action.name;
    const selectedContact = event.detail.row;

      if (actionName === 'edit') {
    this.selectedContactId = selectedContact.Id;
    this.phone = selectedContact.Phone || '';
    this.isEditing = true;
    this.isModalOpen = true;
}

if (actionName === 'delete') {
    this.deleteContact(selectedContact.Id);
}

    console.log('Ação selecionada:', actionName);
    console.log('Contato selecionado:', selectedContact);
}

async deleteContact(contactId) {
    const confirmed = await LightningConfirm.open({
        message: 'Tem certeza de que deseja excluir este contato?',
        label: 'Confirmar exclusão',
        theme: 'warning'
    });

    if (!confirmed) {
        return;
    }

    try {
        await deleteRecord(contactId);

        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Sucesso!',
                message: 'Contato excluído com sucesso.',
                variant: 'success'
            })
        );

        await refreshApex(this.wiredContactsResult);

    } catch (error) {
        this.dispatchEvent(
            new ShowToastEvent({
                title: 'Erro ao excluir',
                message: error.body?.message || 'Não foi possível excluir o contato.',
                variant: 'error'
            })
        );
    }
}


    async handleSuccess() {
    const message = this.isEditing
        ? 'Contato atualizado com sucesso.'
        : 'Contato cadastrado com sucesso.';

    this.dispatchEvent(
        new ShowToastEvent({
            title: 'Sucesso!',
            message: message,
            variant: 'success'
        })
    );

    this.isModalOpen = false;
    this.selectedContactId = undefined;
    this.isEditing = false;

    await refreshApex(this.wiredContactsResult);
  }
}
