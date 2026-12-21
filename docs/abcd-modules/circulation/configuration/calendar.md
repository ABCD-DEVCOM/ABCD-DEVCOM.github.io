---
title: Calendar, Opening Days and Currency
sidebar_label: Calendar & Opening Days
sidebar_position: 3
---

# Calendar, Opening Days and Currency

ABCD counts the loans and the pickup deadline of the reservations in **opening days**. Two pages tell it when the library is closed: the weekly opening hours and the calendar of holidays.

## 1. Currency, working days and working hours

**Access:** **Loan** > **Configuration** > **Currency, working days and working hours** (file `circulation/def/<lang>/locales.tab`)

![Opening days and hours](../../../media/abcd-modules/circulation/opening-hours.png)

| Field | Description |
| :--- | :--- |
| **Local currency** | Currency of the fines, shown at the desk and in the OPAC. |
| **Decimals** | Number of decimals of the amounts (2 for cents). |
| **Thousand separator** | Character between thousands. |
| **Fine** | Default fine per day overdue, used when the **Fine** column of the loan policy is empty. |
| **Date format** | Read only: the date format of Central (`config.php`). |
| **Working days / Working hours** | Check the days the library opens and fill in the hours. A day without hours is a **closed day**: no due date falls on it and it is not counted in the length of a loan. |

Click **Update** to save.

## 2. Calendar of holidays

**Access:** **Loan** > **Configuration** > **Calendar** (file `circulation/def/<lang>/feriados.tab`)

![Calendar of holidays](../../../media/abcd-modules/circulation/calendar.png)

1. Use the `<<` and `>>` buttons to go to a month.
2. Check the days when the library is closed (holidays, recess).
3. Click **Update**.

The [configuration dashboard](./settings.md) shows the same calendar as a month view, with the holidays, the closed days and the next holiday. It warns when no holiday is marked.

:::warning Update the calendar every year
The file has one line per month and one character per day (`F` marks a holiday), with no year. A holiday that changes date every year (Easter, Carnival) must be marked again each year.
:::

## 3. How the dates are computed

| Date | Rule |
| :--- | :--- |
| **Due date of a loan in days** | The days of the loan are counted from the day of the loan (which counts as the first day), skipping holidays and closed days. |
| **Due date of a loan in hours** | The hours are added to the time of the loan. |
| **New due date of a renewal** | Same rule, counted from the day of the renewal. |
| **Pickup deadline of a reservation** | The **Days wait** of the policy (2 by default), counted the same way from the day the copy is set aside. |
| **Days overdue** | The days between the due date and the return. |

For example, with a 2-day loan made on a Friday, Saturday and Sunday closed: Friday is day 1, the due date is Monday.
