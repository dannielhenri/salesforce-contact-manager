public with sharing class ContactController {

    // Busca contatos relacionados a uma Conta
    @AuraEnabled(cacheable=true)
    public static List<Contact> getContactByAccountId(String contaID) {
        return [
            SELECT Id, Name, Email, Phone, Title
            FROM Contact
            WHERE AccountId = :contaID
            WITH USER_MODE
        ];
    }

    // Busca as Contas disponíveis
    @AuraEnabled(cacheable=true)
    public static List<Account> getAccounts() {
        return [
            SELECT Id, Name
            FROM Account
            WITH USER_MODE
            ORDER BY Name
            LIMIT 100
            
        ];
    }
}
    
