export type ContactStatistic = {
    amountContacts: number;
    sumIncomeFromOrdersApprovedAndDelivered: number;
};

export type SaleOrderStatistic = {
    amountOrdersApprovedAndDeliveredThisMonth: number;
    sumIncomeFromOrdersApprovedAndDelivered: number;
};

export type GeneralStatistic = {
    amountContacts: number;
    amountOrdersApprovedAndDeliveredThisMonth: number;
    sumIncomeFromOrdersApprovedAndDelivered: number;
};
