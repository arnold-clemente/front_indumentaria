import { environment } from "../../../environments/environment";
import { Injectable } from '@angular/core';


@Injectable({
    providedIn: 'root'
})
export class ImageService {

    getImageUrl(path: string): string {
        return `${environment.imageUrl}/${path}`;
    }

}
