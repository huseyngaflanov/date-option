class DateOption {
    constructor(date = new Date()) {
        this.date = date;
    }
    getMilliseconds() {
        return this.date.getMilliseconds();
    }
    getSeconds() {
        return this.date.getSeconds();
    }
    getMinutes() {
        return this.date.getMinutes();
    }
    getHours() {
        return this.date.getHours();
    }
    getDay() {
        return this.date.getDay();
    }
    getMonth() {
        return this.date.getMonth();
    }
    getFullYear() {
        return this.date.getFullYear();
    }
    getMilitaryTime() {
        let finaltime = '';
        let hours = this.date.getHours();
        let minutes = this.date.getMinutes();
        if (hours < 10) {
            finaltime += `0${hours}:`;
        } else {
            finaltime += `${hours}:`;
        }
        if (minutes < 10) {
            finaltime += `0${minutes}`;
        } else {
            finaltime += `${minutes}`;
        }

        return(finaltime);
    }
    getDayMonthYearFormat () {
        let day = this.date.getDay();
        let month;
        let year = this.date.getFullYear();
        switch (this.date.getMonth()) {
            case 0:
              month = 'January';
              break;
            case 1:
              month = 'February';
              break;
            case 2:
              month = 'March';
              break;
            case 3:
              month = 'April';
              break;
            case 4:
              month = 'May';
              break;
            case 5:
              month = 'June';
              break;
            case 6:
              month = 'July';
              break;
            case 7:
              month = 'August';
              break;
            case 8:
              month = 'September';
              break;
            case 9:
              month = 'October';
            case 10:
              month = 'November';
            case 11:
              month = 'December';
              break;
            default:
              break;
        }
        return `${day} ${month} ${year}`;
    }
}

module.exports = { DateOption };