import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { Observable } from "rxjs";
import { ContactStatistic, GeneralStatistic, SaleOrderStatistic } from "./statistic.model";

@Injectable({ providedIn: "root" })
export class StatisticService {
    private readonly httpClient = inject(HttpClient);
    private readonly apiUrl = `${environment.apiBaseUrl}/statistics`;

    public getContactStatistic(): Observable<ContactStatistic> {
        return this.httpClient.get<ContactStatistic>(`${this.apiUrl}/contacts`);
    }

    public getSaleOrderStatistic(): Observable<SaleOrderStatistic> {
        return this.httpClient.get<SaleOrderStatistic>(`${this.apiUrl}/sale-orders`);
    }

    public getGeneralStatistic(): Observable<GeneralStatistic> {
        return this.httpClient.get<GeneralStatistic>(this.apiUrl);
    }
}
